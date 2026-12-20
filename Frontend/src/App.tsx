import { useEffect, useState } from 'react';

import {
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Machines from './pages/Machines';
import Queue from './pages/Queue';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';

import Login from './pages/Login';
import SignUp from './pages/SignUp';

import ProtectedRoute from './components/Protected_R';
import PageLayout from './components/PageLayout';
import type { Notification_Data } from './types/notifications';
import { socket } from './services/socket';
import { NotificationProvider } from './context/Notification_Context';

function DashboardLayout() {

    const storedUser = sessionStorage.getItem("user");

    let userName = "User";

    if (storedUser) {
        try {
            const parseUser = JSON.parse(storedUser);
            userName = parseUser.name || "User";
        } catch (error) {
            userName = "User";
        }
    }

    const [notifications, setNotifications] = useState<Notification_Data[]>(() => {
        try {
            const saved = localStorage.getItem("notifications");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem("notifications", JSON.stringify(notifications));
    }, [notifications]);

    useEffect(() => {

        socket.connect();

        const addNotification = (
            title: string,
            message: string,
            type: Notification_Data["type"]
        ) => {
            setNotifications((prev) => [
                {
                    id: Date.now() + Math.random(),
                    title,
                    message,
                    time: new Date().toLocaleTimeString(),
                    type
                },
                ...prev
            ]);
        };

        const handleAvailable = (data: { machineId: number }) => {
            addNotification(
                "Machine Available",
                `Machine ${data.machineId} is now available.`,
                "success"
            );
        };

        const handleAllocated = (data: {
            machineName: string;
            userName: string;
        }) => {
            if (data.userName !== userName) return;

            addNotification(
                "Reservation Confirmed",
                `${data.machineName} has been reserved for you.`,
                "info"
            );
        };

        const handleRunning = (data: {
            machineId: number;
            userName: string;
        }) => {
            if (data.userName !== userName) return;

            addNotification(
                "Washing Started",
                `Your washing cycle on Machine ${data.machineId} has started.`,
                "info"
            );
        };

        const handleCompleted = (data: {
            machineId: number;
            userName: string;
        }) => {
            if (data.userName !== userName) return;

            addNotification(
                "Washing Completed",
                `Your washing cycle on Machine ${data.machineId} has completed.`,
                "success"
            );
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

            socket.disconnect();
        };

    }, [userName]);

    useEffect(() => {

        socket.connect();

        return () => {

            socket.disconnect();
        }
    })


    return (
        <NotificationProvider>
            <div className='flex min-h-screen bg-[#F7F8FA]'>

            <Sidebar />

            <div className='flex-1 min-w-0'>
                <Outlet context={{ userName }}/>
            </div>

        </div>
        </NotificationProvider>
    );
}


export default function App() {

    return (

        <Routes>

            <Route path='/' element={<Navigate to="/signup" replace />} />

            <Route path='/login' element={<Login />} />

            <Route path='/signup' element={<SignUp />} />

            <Route element={<ProtectedRoute />}>

                <Route element={<DashboardLayout />}>

                    <Route path='/dashboard' element={<PageLayout title='Dashboard'><Dashboard /></PageLayout>}/>

                    <Route path='/machines' element={<PageLayout title='Machines'><Machines /></PageLayout>}/>

                    <Route path='/queue' element={<PageLayout title='Waiting Queue'><Queue /></PageLayout>}/>

                    <Route path='/notifications' element={<PageLayout title='Notifications'><Notifications /></PageLayout>}/>

                    <Route path='/settings' element={<PageLayout title='Settings'><Settings /></PageLayout>}/>

                </Route>

            </Route>

        </Routes>

    );
}
