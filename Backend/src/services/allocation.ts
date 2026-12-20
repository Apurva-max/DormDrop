import { prisma } from "../config/db.js";

export const allocate_next_user = async () => {

    return await prisma.$transaction(async (tx) => {

        const machine = await tx.machine.findFirst({
            where: {status: "AVAILABLE"},
            orderBy: {id: "asc"}
        })

        if(!machine){
            return {
                allocated: false,
                message: "No available machine"
            }
        }

        const user = await tx.notify_queue.findFirst({
            where: {userId: {not: null}},
            orderBy: {createdAt: "asc"}
        })

        if(!user || user.userId === null){
            return {
                allocated: false,
                message: "No users in waiting queue"
            }
        }

        const reservedAt = new Date();

        await tx.machine.update({
            where: {id: machine.id},
            data: {
                status: "RESERVED",
                reservedBy: user.userName,
                reserved_UserId: user.userId,
                reservedAt: reservedAt
            }
        })

        await tx.notify_queue.delete({
            where: {id: user.id}
        })

        return {
            allocated: true,
            message: "Machine allocated successfully",
            machineId: machine.id,
            machineName: machine.name,
            userName: user.userName,
            userId: user.userId,
            reservedAt
        }

    })
}