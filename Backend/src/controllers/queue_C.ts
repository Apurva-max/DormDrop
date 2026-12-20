import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { getIo } from "../socket.js";

export const join_queue = async (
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

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const cleanName = user.name;

        const result = await prisma.$transaction(async (tx) => {

            const existingQueue = await tx.notify_queue.findFirst({
                where: { userId }
            });

            if (existingQueue) {
                return {
                    alreadyJoined: true,
                    alreadyReserved: false,
                    alreadyRunning: false,
                    machineName: null,
                    queueEntry: existingQueue
                };
            }

            const existingReservation = await tx.machine.findFirst({
                where: {
                    reserved_UserId: userId,
                    status: "RESERVED"
                }
            });

            if (existingReservation) {
                return {
                    alreadyJoined: false,
                    alreadyReserved: true,
                    alreadyRunning: false,
                    machineName: existingReservation.name,
                    queueEntry: null
                };
            }

            const existingCycle = await tx.cycle_Session.findFirst({
                where: {
                    userId,
                    completedAt: null
                }
            });

            if (existingCycle) {
                return {
                    alreadyJoined: false,
                    alreadyReserved: false,
                    alreadyRunning: true,
                    machineName: null,
                    queueEntry: null
                };
            }

            const queueEntry = await tx.notify_queue.create({
                data: {
                    userName: cleanName,
                    userId
                }
            });

            return {
                alreadyJoined: false,
                alreadyReserved: false,
                alreadyRunning: false,
                machineName: null,
                queueEntry
            };
        });

        if (result.alreadyJoined) {
            return res.status(409).json({
                message: "You are already in the waiting queue"
            });
        }

        if (result.alreadyReserved) {
            return res.status(409).json({
                message: `You already have a reservation for ${result.machineName}`
            });
        }

        if (result.alreadyRunning) {
            return res.status(409).json({
                message: "You already have a washing cycle running"
            });
        }

        getIo().emit("queue:updated", {
            message: "A new user joined the waiting queue"
        });

        return res.status(201).json({
            message: "You have joined the waiting queue",
            queueEntry: result.queueEntry
        });

    } catch (error) {

        console.error("Join Queue error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const get_queue = async (
    req: Request,
    res: Response
) => {
    try {

        const queue = await prisma.notify_queue.findMany({
            orderBy: { createdAt: "asc" }
        });

        return res.status(200).json({
            message: "Global Waiting queue fetched successfully",
            queue
        });

    } catch (error) {

        console.error("Get Queue error:", error);

        return res.status(500).json({
            message: "Internal Server error"
        });
    }
};
