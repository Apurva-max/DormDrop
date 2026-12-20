import { prisma } from "../config/db.js";
import { getIo } from "../socket.js";
import { allocate_next_user } from "./allocation.js";
import { start_reservation } from "./reservation.js";

export const recover_running = async () => {

    try {
        
        const machines = await prisma.machine.findMany({
            where: {status: "RUNNING"},
            include: {
                sessions: {
                    where: {completedAt: null},
                    orderBy: {endsAt: "desc"},
                    take: 1
                }
            }
        })

        for(const machine of machines){

            const cycle = machine.sessions[0];

            if(!cycle) continue;

            const remaining_time = cycle.endsAt.getTime() - Date.now();

            console.log(`Remaining Machine ${machine.id}, remaining time: ${remaining_time} ms`);

            setTimeout(async () => {

                try {
                    
                    await prisma.$transaction(async (tx) => {

                        await tx.cycle_Session.update({
                            where: {
                                id: cycle.id
                            },

                            data: {completedAt: new Date()}
                        })

                        await tx.machine.update({
                            where: {id: machine.id},
                            data: {status: "AVAILABLE", reservedBy: null, reserved_UserId: null,reservedAt: null}
                        })
                    })

                    console.log(`Machine ${machine.id} is now Available`);

                    const allocation = await allocate_next_user();

                    console.log("Automatic allocation result:", allocation);

                    if(allocation.allocated && allocation.machineId !== undefined && allocation.reservedAt){

                        start_reservation(allocation.machineId, allocation.reservedAt)

                        getIo().emit("machine:allocated", {
                        machineId: allocation.machineId,
                        machineName: allocation.machineName,
                        userName: allocation.userName,
                        message: `${allocation.machineName} has been reserved for ${allocation.userName}`
                    });
                
                } else {

                    getIo().emit("machine:available", {
                        machineId: machine.id,
                        message: `Machine ${machine.id} is now available`
                    })
                }
                
                } catch (error) {
                    console.log("Ccyle recovery error:", error);
                }
            }, Math.max(0, remaining_time))
        }

    } catch (error) {
        console.error("Running cycle recovery failed:", error);

    }
}   