import { useState, useEffect } from "react";

import {
    Bell,
    Clock,
    Timer
} from "lucide-react";

import API from "../services/api";

export default function Settings() {
    const [timer, setTimer] = useState(true);
    const [duration, setDuration] = useState(5);
    const [notify, setNotify] = useState(true);

    useEffect(() => {

        const fetch_settings = async () => {

            try {
                
                const response = await API.get("/settings/all");

                const settings = response.data.settings;

                setTimer(settings.timer);
                setDuration(settings.duration);
                setNotify(settings.notifications);


            } catch (error) {

                console.error("Failed to fetch settings:", error);
                
            }
        }

        fetch_settings();
    }, []);

    const handle_timer = async(value: boolean) => {

        setTimer(value);

        try {
            
            await API.put("/settings/update", {
                timer: value
            })

        } catch (error) {
            console.error("Failed to update timer:", error);
        }
    }

    const handle_duration = async (minutes: number) => {

        setDuration(minutes);

        try {
            
            await API.put("/settings/update", {
                duration: minutes
            })

        } catch (error) {
            console.error("Failed to update duration:", error);
        }
    }

    const handle_notify = async (value: boolean) =>  {
        setNotify(value);

        try {
            
            await API.put("/settings/update", {
                notifications: value
            })

        } catch (error) {
            console.error("Failed to update notifications:", error);
        }
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">
                    Settings
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                    Manage your reservation and notification preferences.
                </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">

                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Reservation Settings
                </h3>

                <div className="flex items-center justify-between py-4 border-b border-gray-100">

                    <div className="flex items-center gap-3">

                        <Timer className="text-blue-600" size={22} />

                        <div>
                            <p className="text-sm font-medium text-gray-800">
                                Reservation Timer
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                Automatically expire reservation after the selected time.
                            </p>
                        </div>

                    </div>

                    <input
                        type="checkbox"
                        checked={timer}
                        onChange={(e) => handle_timer(e.target.checked)}
                        className="w-5 h-5 accent-blue-600 cursor-pointer"
                    />

                </div>

                <div className="py-5">

                    <div className="flex items-center gap-3 mb-4">

                        <Clock className="text-amber-600" size={22} />

                        <div>
                            <p className="text-sm font-medium text-gray-800">
                                Reservation Duration
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                Choose how long a machine will be reserved for you.
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-4 gap-3">

                        {[5, 15, 20, 25].map((minutes) => (

                            <button
                                key={minutes}
                                disabled={!timer}
                                onClick={() => handle_duration(minutes)}
                                className={`py-3 rounded-lg border text-sm font-semibold transition
                                    ${
                                        duration === minutes
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-white text-gray-700 border-gray-200 hover:border-blue-500"
                                    }
                                    disabled:opacity-40 disabled:cursor-not-allowed
                                `}
                            >
                                {minutes} min
                            </button>

                        ))}

                    </div>

                    <p className="text-xs text-gray-500 mt-3">
                        Default reservation duration is 5 minutes.
                    </p>

                    {!timer && (
                        <p className="text-xs text-amber-600 mt-2">
                            Reservation timer is turned off. Your reservation will not expire automatically.
                        </p>
                    )}

                </div>

            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">

                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Notification Settings
                </h3>

                <div className="flex items-center justify-between py-4">

                    <div className="flex items-center gap-3">

                        <Bell className="text-blue-600" size={22} />

                        <div>
                            <p className="text-sm font-medium text-gray-800">
                                Notifications
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                Receive updates about your laundry activity.
                            </p>
                        </div>

                    </div>

                    <input
                        type="checkbox"
                        checked={notify}
                        onChange={(e) => handle_notify(e.target.checked)}
                        className="w-5 h-5 accent-blue-600 cursor-pointer"
                    />

                </div>

                <p className="text-xs text-gray-500 mt-2">
                    Machine availability status will always remain visible,
                    even when notifications are turned off.
                </p>

            </div>

        </div>
    );
}
