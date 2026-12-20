import type { Request, Response } from "express";
import {prisma} from "../config/db.js";

export const create = async (
    req: Request,
    res: Response
) => {

    try {
        
        console.log("Create machine  called");

        const {name} = req.body;

        console.log("Machine name:", name);

        if(!name){
            return res.status(400).json({
                message: "Machine name is required"
            })
        }

        const machine = await prisma.machine.create({
            data: {name}
        });

        console.log("Machine created:", machine);

        return res.status(201).json({
            message: "Machine created successfully",
            machine
        })

    } catch (error) {
        console.error("Create machine error:", error);

        return res.status(500).json({
            message: "Internal Server error"
        })
        
    }
}



export const getAll = async (
    req: Request,
    res: Response
) => {

    try {

        const machines = await prisma.machine.findMany({
            orderBy: { id: "asc" },

            include: {
                sessions: {
                    where: {
                        completedAt: null
                    },
                    orderBy: {
                        startedAt: "desc"
                    },
                    take: 1,
                    select: {
                        userName: true
                    }
                }
            }
        });

        const updatedMachines = machines.map(
            ({ sessions, ...machine }) => {

                return {
                    ...machine,

                    reservedBy:
                        machine.status === "RUNNING"
                            ? sessions[0]?.userName ?? null
                            : machine.reservedBy
                };
            }
        );

        return res.status(200).json({
            message: "Machine fetched successfully",
            machines: updatedMachines
        });

    } catch (error) {

        console.error("Get machines error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });

    }
};


