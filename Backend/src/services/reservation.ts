import { prisma } from "../config/db.js";
import { allocate_next_user } from "./allocation.js";
import { getIo } from "../socket.js";
import { create_notifications } from "../controllers/notifications_C.js";

const reservation_time = new Map<number, ReturnType<typeof setTimeout>>

const reservation_settings = async (userId: number) => {

        const settings = await prisma.user_Settings.findUnique({
            where: {userId}
        })

        return {
            timer: settings?.timer ?? true,
            duration: settings?.duration ?? 5
        }
    }

export const start_reservation = async (
    machineId: number,
    reservedAt: Date,
    remainingDelay? : number 
) => {

    const machine = await prisma.machine.findFirst({
        where: {id: machineId, status: "RESERVED", reservedAt}
    })
    
    if(!machine || machine.reserved_UserId === null){
        return;
    }

    const settings = await reservation_settings(machine.reserved_UserId);

    if(!settings.timer){
        console.log(`Reservation timer disabled for Reservation ${machineId}`);
        return;
    }

    const delay = remainingDelay ?? settings.duration * 60 * 1000;

    const existing_timer = reservation_time.get(machineId);

    if(existing_timer){
        clearTimeout(existing_timer);
    }

    const timer = setTimeout(async () => {

        try {

            // Get reservation owner before expiring reservation
            const machine = await prisma.machine.findFirst({
                where: {
                    id: machineId,
                    status: "RESERVED",
                    reservedAt
                }
            });

            if (!machine) return;

            const expiredUserId = machine.reserved_UserId;

            reservation_time.delete(machineId);

            console.log("Reservation expired for machine:", machineId);
            console.log("Expired user ID:", expiredUserId);

            // Expire reservation
            const result = await prisma.machine.updateMany({
                where: {
                    id: machineId,
                    status: "RESERVED",
                    reservedAt
                },
                data: {
                    status: "AVAILABLE",
                    reservedBy: null,
                    reserved_UserId: null,
                    reservedAt: null
                }
            });

            if (result.count === 0) return;

            console.log(`Reservation expired for Machine ${machineId}`);

            // Save notification for user whose reservation expired
            if (expiredUserId !== null) {

                const notification = await create_notifications(
                    expiredUserId,
                    "Reservation Expired",
                    `Your reservation for Machine ${machineId} has expired.`,
                    "WARNING"
                );

                console.log("Expiry notification result:", notification);
            }else {

                console.log("Expired user ID is missing");
            }

            getIo().emit("machine:available", {
                machineId,
                message: `Reservation expired. Machine ${machineId} is available`
            });

            const waiting_Users = await prisma.notify_queue.findMany({
                where: {userId: { not: null}},
                select: {userId: true}
            })

            for(const waiting_User of waiting_Users){
                if(waiting_User.userId !== null){

                    await create_notifications(
                        waiting_User.userId,
                        "Machine allocated",
                        `Machine ${machineId} is now available.`,
                        "INFO"
                    )
                }
            }

            // Allocate machine to next FIFO user
            const allocation = await allocate_next_user();

            console.log("Next user allocation:", allocation);

            if (allocation.allocated) {

                getIo().emit("queue:updated", {
                    message: "Waiting queue updated after reservation expiry"
                });

                if (
                    allocation.machineId !== undefined &&
                    allocation.reservedAt
                ) {

                    start_reservation(
                        allocation.machineId,
                        allocation.reservedAt
                    );

                    // Save notification for newly allocated user
                    if (allocation.userId !== undefined) {

                        await create_notifications(
                            allocation.userId,
                            "Machine Reserved",
                            `${allocation.machineName} has been reserved for you.`,
                            "SUCCESS"
                        );

                    }

                    getIo().emit("machine:allocated", {
                        machineId: allocation.machineId,
                        machineName: allocation.machineName,
                        userName: allocation.userName,
                        message: `${allocation.machineName} reserved for ${allocation.userName}`
                    });
                }
            }

        } catch (error) {

            console.error("Reservation expiry error:", error);

        }

    }, delay);

    reservation_time.set(machineId, timer);
};

export const cancel_reservation = (machineId: number) => {

    const timer = reservation_time.get(machineId);

    if(timer){
        clearTimeout(timer);
        reservation_time.delete(machineId);

        console.log(`Reservation timer cancelled for Machine ${machineId}`);
    }
}


export const recover_reservation = async () => {

    try {
        
        const machines = await prisma.machine.findMany({
            where : {status: "RESERVED"}
        })

        for(const machine of machines) {
            if(!machine.reservedAt) continue;

            if(machine.reserved_UserId === null) continue;

            const settings = await reservation_settings(
                machine.reserved_UserId
            )

            if(!settings.timer){
                console.log(`Reservation timer disabled for Machine ${machine.id}`);
                continue;
            }

            const elapsed_time = Date.now() - machine.reservedAt.getTime();

            const total_time = settings.duration * 60 * 1000;

            const remaining_time = total_time - elapsed_time;

            console.log(`Machine ${machine.id} remaining reservation time: ${remaining_time} ms`)

            start_reservation(
                machine.id,
                machine.reservedAt,
                Math.max(0, remaining_time)
            )
        }

        console.log("Reservation recovery completed");

    } catch (error) {

        console.error(" Reservation recovery failed", error);
        
    }
}