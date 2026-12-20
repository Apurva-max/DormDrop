import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { start_reservation, cancel_reservation } from "../services/reservation.js";

export const get_settings = async (
    req: Request,
    res: Response
) => {

    try {

        const userId = res.locals.userId;

        const settings = await prisma.user_Settings.upsert({

            where: { userId },

            update: {},

            create: { userId }

        });

        return res.status(200).json({
            message: "Settings fetched successfully",
            settings
        });

    } catch (error) {

        console.error("Get Settings Error:", error);

        return res.status(500).json({
            message: "Failed to fetch settings"
        });

    }
};


// PUT: Update logged-in user's settings
export const update_settings = async (
    req: Request,
    res: Response
) => {

    try {

        const userId = res.locals.userId;

        const {
            timer,
            duration,
            notifications
        } = req.body;

        const previous_settings = await prisma.user_Settings.findUnique({
            where: {userId}
        })


        if (
            timer !== undefined &&
            typeof timer !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid timer value"
            });
        }


        if (
            notifications !== undefined &&
            typeof notifications !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid notification value"
            });
        }


        if (
            duration !== undefined &&
            ![5, 15, 20, 25].includes(duration)
        ) {
            return res.status(400).json({
                message: "Duration must be 5, 15, 20 or 25 minutes"
            });
        }


        const settings = await prisma.user_Settings.upsert({

            where: { userId },

            update: {
                ...(timer !== undefined && { timer }),
                ...(duration !== undefined && { duration }),
                ...(notifications !== undefined && { notifications })
            },

            create: {
                userId,
                timer: timer ?? true,
                duration: duration ?? 5,
                notifications: notifications ?? true
            }

        });

        if(timer !== undefined && previous_settings?.timer !== timer){

            const reserved_Machines = await prisma.machine.findMany({
                where: {
                    status: "RESERVED",
                    reserved_UserId: userId
                }
            })

            for(const machine of reserved_Machines){
                if(timer === false){
                    cancel_reservation(machine.id)
                } else {
                    const new_ReservedAt = new Date();

                    await prisma.machine.update({
                        where: {id: machine.id},
                        data: {reservedAt: new_ReservedAt}
                    })

                    start_reservation(
                        machine.id,
                        new_ReservedAt
                    )
                }
            }
        }

        return res.status(200).json({
            message: "Settings updated successfully",
            settings
        });

    } catch (error) {

        console.error("Update Settings Error:", error);

        return res.status(500).json({
            message: "Failed to update settings"
        });

    }
};
