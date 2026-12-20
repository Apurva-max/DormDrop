import {prisma} from "../config/db.js"
import type { Request, Response } from "express";

export const get_notifications = async (
    req: Request,
    res: Response
) => {

    try {
        
        const userId = Number(res.locals.userId);

        if(!userId || isNaN(userId)){
            return res.status(401).json({
                message: "Invalid user"
            })
        }

        const notifications = await prisma.notification.findMany({

            where: {
                userId: userId,
            },

            orderBy: {
                createdAt: "desc"
            }
        })

        return res.status(200).json({
            message: "Notifications fetched successfully",
            notifications
        })

    } catch (error) {
        
        console.log("Get Notifications Error:", error);

        return res.status(500).json({
            message: "Unable to fetch notifications"
        })
    }
}

export const create_notifications = async(
    userId: number,
    title: string,
    message: string,
    type: "SUCCESS" | "WARNING" | "INFO"
) => {

    try {

        const settings = await prisma.user_Settings.findUnique({
            where: {userId}
        })

        if(settings && !settings.notifications){
            console.log(`Notifications disabled for User ${userId}`);
            return null;
        }
        
        const notification = await prisma.notification.create({

            data: {
                userId,
                title,
                message,
                type
            }
        })

        return notification

    } catch (error) {
        
        console.log("Create notification Error:", error);

        return null;
    }
}

export const notification_read = async (
    req: Request,
    res: Response
) => {

    try {
        
        const userId = Number(res.locals.userId);
        const notificationId = Number(req.params.id);

        if(!Number.isInteger(notificationId) || notificationId <= 0){
            return res.status(400).json({
                message: "Invalid notification ID"
            })
        }

        const result = await prisma.notification.updateMany({
            where: {id: notificationId, userId},
            data: {isRead: true}
        })

        if(result.count === 0){
            return res.status(404).json({
                message: "Notification not founsd"
            })
        }

        return res.status(200).json({
            message: "Notification marked as read"
        })

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Failed to mark notification as read"
        })
    }
}

export const delete_notification = async(
    req: Request,
    res: Response
) => {

    try {
        
        const userId = Number(res.locals.userId);
        const notificationId = Number(req.params.id);

        if(!Number.isInteger(notificationId) || notificationId <= 0){
            return res.status(400).json({
                message: "Invalid notification ID"
            })
        }

        const result = await prisma.notification.deleteMany({
            where: {id: notificationId, userId},
        })

        if(result.count === 0){
            return res.status(404).json({
                message: "Notification not found"
            })
        }

        return res.status(200).json({
            message: "Notification deleted successfully"
        })

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Failed to delete notification"
        })
    }
}

export const clear_notification = async(
    req: Request,
    res: Response
) => {

    try {
        
        const userId = Number(res.locals.userId);
        
        await prisma.notification.deleteMany({
            where: {userId}
        })

        return res.status(200).json({
            message: "All notifications cleared"
        })

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Failed to clear notifications"
        })
    }
}