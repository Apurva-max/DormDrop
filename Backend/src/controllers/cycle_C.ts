import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { getIo } from "../socket.js";
import { allocate_next_user } from "../services/allocation.js";
import { start_reservation } from "../services/reservation.js";
import { create_notifications } from "./notifications_C.js";

export const start_cycle = async (
    req: Request,
    res: Response
) => {

    try {

        const userId = Number(res.locals.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                message: "Invalid user"
            });
        }

        const { machineId, duration } = req.body;

        console.log("machineId:", machineId, typeof machineId);
        console.log("durationMinutes:", duration, typeof duration);

        if (
            !Number.isInteger(machineId) ||
            !Number.isInteger(duration) ||
            duration <= 0
        ) {
            return res.status(400).json({
                message: "Valid machineId and duration are required"
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const machine = await prisma.machine.findUnique({
            where: { id: machineId }
        });

        if (!machine) {
            return res.status(404).json({
                message: "Machine not found"
            });
        }

        if (machine.status === "RUNNING") {
            return res.status(400).json({
                message: "Machine is already running"
            });
        }

        if (
            machine.status === "RESERVED" &&
            machine.reserved_UserId !== userId
        ) {
            return res.status(403).json({
                message: "This machine is reserved for another user"
            });
        }

        const userName = user.name;

        const startedAt = new Date();

        const endsAt = new Date(
            startedAt.getTime() + duration * 60 * 1000
        );

        const cycle = await prisma.$transaction(async (tx) => {

            const newCycle = await tx.cycle_Session.create({
                data: {
                    machineId,
                    userName,
                    userId,
                    startedAt,
                    endsAt
                }
            });

            await tx.machine.update({
                where: {
                    id: machineId
                },
                data: {
                    status: "RUNNING",
                    reservedBy: null,
                    reserved_UserId: null,
                    reservedAt: null
                }
            });

            return newCycle;
        });

        await create_notifications(
            userId,
            "Washing Cycle Started",
            `Your washing cycle on Machine ${machineId} has started.`,
            "SUCCESS"
        );

        getIo().emit("machine:running", {
            machineId,
            userName,
            startedAt,
            endsAt,
            message: `Machine ${machineId} is now running`
        });

        setTimeout(async () => {

            try {

                await prisma.$transaction(async (tx) => {

                    await tx.cycle_Session.update({
                        where: { id: cycle.id },
                        data: { completedAt: new Date() }
                    });

                    await tx.machine.update({
                        where: { id: machineId },
                        data: {
                            status: "AVAILABLE",
                            reservedBy: null,
                            reserved_UserId: null,
                            reservedAt: null
                        }
                    });
                });

                console.log(`Machine ${machineId} is now Available`);

                await create_notifications(
                    userId,
                    "Washing Cycle Completed",
                    `Your washing cycle on Machine ${machineId} has been completed.`,
                    "SUCCESS"
                );

                const waiting_Users = await prisma.notify_queue.findMany({
                    where: {userId: {not: null}},
                    select: {userId: true}
                })

                for(const waiting_User of waiting_Users){

                    if(waiting_User.userId !== null){

                        await create_notifications(
                            waiting_User.userId,
                            "Machine Available",
                            `Machine ${machineId} is now available.`,
                            "INFO"
                        )
                    }
                }

                const allocation = await allocate_next_user();

                getIo().emit("machine:completed", {
                    machineId,
                    userName,
                    message: `Washing cycle on Machine ${machineId} has been completed`
                });

                console.log("Automatic allocation result:", allocation);

                if (
                    allocation.allocated &&
                    allocation.machineId !== undefined &&
                    allocation.reservedAt
                ) {
                    start_reservation(
                        allocation.machineId,
                        allocation.reservedAt
                    );
                }

                if (allocation.allocated) {

                    if(allocation.userId !== undefined){
                    await create_notifications(
                        allocation.userId,
                        "Machine Reserved",
                        `${allocation.machineName} has been reserved for you.`,
                        "SUCCESS"
                    );
                    } else {
                        console.log("Allocated user ID is missing");
                    }

                    getIo().emit("machine:allocated", {
                        machineId: allocation.machineId,
                        machineName: allocation.machineName,
                        userName: allocation.userName,
                        message: `${allocation.machineName} has been reserved for ${allocation.userName}`
                    });

                } else {

                    getIo().emit("machine:available", {
                        machineId,
                        message: `Machine ${machineId} is now available`
                    });
                }

                console.log(`Machine ${machineId} is now AVAILABLE`);

            } catch (error) {
                console.error("Cycle completion error:", error);
            }

        }, duration * 60 * 1000);

        return res.status(201).json({
            message: "Washing cycle started successfully",
            cycle
        });

    } catch (error) {

        console.error("Start Cycle error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
