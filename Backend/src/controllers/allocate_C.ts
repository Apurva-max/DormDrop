import type { Request, Response } from "express";

import { allocate_next_user } from "../services/allocation.js";
import { start_reservation } from "../services/reservation.js";
import { getIo } from "../socket.js";

export const allocate_machine = async (
    req: Request,
    res: Response
) => {

    try {
        
        const allocation = await allocate_next_user();

        if(allocation.allocated){
            getIo().emit("queue:updated", {
                message: "Waiting queue updated"
            })
        }

        if(allocation.allocated && allocation.machineId !== undefined && allocation.reservedAt){
            start_reservation(allocation.machineId, allocation.reservedAt);

            getIo().emit("machine:allocated", {
                machineId: allocation.machineId,
                machineName: allocation.machineName,
                userName: allocation.userName,
                message: `${allocation.machineId} has been reserved for ${allocation.userName}`
            })
        }

        return res.status(200).json(allocation);

    } catch (error) {
        console.error("Machine Allocated error:", error);

        return res.status(500).json({
            message: "Internal server error"
        })
    }
}