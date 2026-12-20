import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import API from "../services/api";
import { socket } from "../services/socket";
import ToastContainer from "../components/Toast_Container";
import type { Toast_Data } from "../components/Toast_Container";

export type Notification_type = "success" | "warning" | "info";

export interface Notification_Data {
    id: number;
    title: string;
    message: string;
    time: string;
    type: Notification_type;
    isRead: boolean;
}

interface NotificationContext_Type {
    notifications: Notification_Data[];
    setNotifications: React.Dispatch<React.SetStateAction<Notification_Data[]>>;
    toasts: Toast_Data[];
    setToasts: React.Dispatch<React.SetStateAction<Toast_Data[]>>;
    fetchNotifications: () => Promise<void>;
}

const NotificationContext =
    createContext<NotificationContext_Type | null>(null);

export function NotificationProvider({
    children
}: {
    children: React.ReactNode;
}) {

    const [notifications, setNotifications] =
        useState<Notification_Data[]>([]);

    const [toasts, setToasts] = useState<Toast_Data[]>([]);

    const fetchNotifications = useCallback(async () => {

        const token = sessionStorage.getItem("token");

        if (!token) {
            setNotifications([]);
            return;
        }

        try {

            const response = await API.get("/notifications/all");

            const formattedNotifications: Notification_Data[] =
                response.data.notifications.map((item: any) => ({
                    id: item.id,
                    title: item.title,
                    message: item.message,
                    time: new Date(item.createdAt).toLocaleTimeString(),
                    type: item.type.toLowerCase(),
                    isRead: item.isRead
                }));

            setNotifications(formattedNotifications);

        } catch (error) {

            console.error(
                "Unable to fetch notifications:",
                error
            );

        }

    }, []);

    useEffect(() => {

        fetchNotifications();

    }, [fetchNotifications]);

    const addToast = (
        title: string,
        message: string,
        type: Notification_type
    ) => {

        const id = Date.now() + Math.random();

        setToasts((prev) => [
            {
                id,
                title,
                message,
                type
            },
            ...prev
        ]);

    };

    useEffect(() => {

        const handleAvailable = (data: {
            machineId: number
        }) => {

            addToast(
                "Machine Available",
                `Machine ${data.machineId} is now available.`,
                "success"
            );

            fetchNotifications();

        };


        const handleAllocated = (data: {
            machineId: number;
            machineName: string;
            userName: string;
        }) => {

            const savedUser = sessionStorage.getItem("user");

            let currentUserName = "";

            try {
                currentUserName = savedUser
                    ? JSON.parse(savedUser).name
                    : "";
            } catch {
                currentUserName = "";
            }

            const isMyReservation =
                data.userName === currentUserName;

            addToast(
                isMyReservation
                    ? "Reservation Confirmed"
                    : "Machine Reserved",

                isMyReservation
                    ? `${data.machineName} has been reserved for you.`
                    : `${data.machineName} has been reserved for ${data.userName}.`,

                "info"
            );

            fetchNotifications();

        };


        const handleRunning = (data: {
            machineId: number;
            userName: string;
        }) => {

            const savedUser = sessionStorage.getItem("user");

            let currentUserName = "";

            try {
                currentUserName = savedUser
                    ? JSON.parse(savedUser).name
                    : "";
            } catch {
                currentUserName = "";
            }

            const isMyCycle =
                data.userName === currentUserName;

            addToast(
                "Washing Started",

                isMyCycle
                    ? `Your washing cycle on Machine ${data.machineId} has started.`
                    : `${data.userName}'s washing cycle on Machine ${data.machineId} has started.`,

                "info"
            );

            fetchNotifications();

        };


        const handleCompleted = (data: {
            machineId: number;
            userName: string;
        }) => {

            const savedUser = sessionStorage.getItem("user");

            let currentUserName = "";

            try {
                currentUserName = savedUser
                    ? JSON.parse(savedUser).name
                    : "";
            } catch {
                currentUserName = "";
            }

            const isMyCycle =
                data.userName === currentUserName;

            addToast(
                "Washing Completed",

                isMyCycle
                    ? `Your washing cycle on Machine ${data.machineId} has completed.`
                    : `${data.userName}'s washing cycle on Machine ${data.machineId} has completed.`,

                "success"
            );

            fetchNotifications();

        };


        socket.on("machine:available", handleAvailable);
        socket.on("machine:allocated", handleAllocated);
        socket.on("machine:running", handleRunning);
        socket.on("machine:completed", handleCompleted);


        return () => {

            socket.off("machine:available", handleAvailable);
            socket.off("machine:allocated", handleAllocated);
            socket.off("machine:running", handleRunning);
            socket.off("machine:completed", handleCompleted);

        };

    }, [fetchNotifications]);


    return (
        <NotificationContext.Provider
            value={{
                notifications,
                setNotifications,
                toasts,
                setToasts,
                fetchNotifications
            }}
        >
            {children}

            <ToastContainer
                toasts={toasts}
                setToasts={setToasts}
            />

        </NotificationContext.Provider>
    );

}


export function useNotifications() {

    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotifications must be used inside NotificationProvider"
        );
    }

    return context;
}
