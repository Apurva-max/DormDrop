import { useEffect, useState } from "react";

import Machine_Card from "../components/Machine_Card";
import useMachines from "../hooks/useMachines";
import API from "../services/api";

export default function Machines() {

    const {
        machines,
        loading,
        error,
        fetchMachines
    } = useMachines();

    const [joining, setJoining] = useState(false);
    const [message, setMessage] = useState("");
    const [isJoined, setIsJoined] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [duration, setDuration] = useState(30);
    const [reservationDuration, setReservationDuration] = useState(5);
    const [reserve_timer, setReserve_timer] = useState(true);
    const [cycle, setCycle] = useState(false);

    const storedUser = sessionStorage.getItem("user");

    let userName = "";

    if (storedUser) {
        try {
            const parsedUser = JSON.parse(storedUser);
            userName = parsedUser.name || "";
        } catch (error) {
            userName = "";
        }
    }

    const my_Reservations = machines.filter(
        (machine) =>
            machine.status === "RESERVED" &&
            machine.reservedBy === userName
    );

    const my_Reservation = my_Reservations[0] || null;

    const handle_join_queue = async () => {

        if (!userName) {
            setMessage("Unable to identify logged-in user.");
            return;
        }

        try {

            setJoining(true);
            setMessage("");

            const response = await API.get("/queue/all");

            const already_joined = response.data.queue.some(
                (entry: { userName: string }) =>
                    entry.userName === userName
            );

            if (already_joined) {
                setIsJoined(true);
                setMessage("You are already in the waiting queue.");
                return;
            }

            await API.post("/queue/join", {
                userName
            });

            setIsJoined(true);

            setMessage(
                "Joined successfully. Checking machine availability..."
            );

            try {

                const allocation_Response = await API.post(
                    "/allocation/allocate"
                );

                const allocation = allocation_Response.data;

                console.log("Allocation API Response:", allocation);

                if (
                    allocation.allocated &&
                    allocation.userName === userName
                ) {

                    setMessage(
                        `${allocation.machineName} has been reserved for you. Start your washing cycle within 5 minutes!`
                    );

                } else if (allocation.allocated) {

                    setMessage(
                        "You have joined the queue. The next user has been allocated a machine."
                    );

                } else {

                    setMessage(
                        "You have joined the waiting queue. No machine is currently available."
                    );
                }

            } catch (allocationError) {

                console.error("Allocation error:", allocationError);

                setMessage(
                    "You joined the queue, but allocation could not be checked. Please refresh shortly."
                );
            }

            await fetchMachines();

        } catch (error) {

            console.log(error);

            const errorMessage = (
                error as {
                    response?: {
                        data?: {
                            message?: string;
                        };
                    };
                }
            ).response?.data?.message;

            setMessage(
                errorMessage || "Unable to join waiting queue. Please try again."
            );

            await fetchMachines();

        } finally {
            setJoining(false);
        }
    };

    const handle_start_cycle = async () => {

        if(!my_Reservation){
            setMessage("No active reservation");
            return;
        }

        try {
            
            setCycle(true);
            setMessage("");

            const response = await API.post("/cycles/start", {
                machineId: my_Reservation.id,
                duration,
                userName
            })

            console.log("Cycle started:", response.data);

            setMessage(`${my_Reservation.name} washing cycle started successfully!`)

            await fetchMachines();

        } catch (error) {
            console.error("Start Cycle error:", error);

            const error_message = (
                error as {
                    response? : {
                        data? : {
                            message?: string;
                        }
                    }
                }
            ).response?.data?.message;

            setMessage(
                error_message || "Unable to start washing cycle."
            );

            await fetchMachines();

        } finally {
            setCycle(false);
        }
    }

    useEffect(() => {

        const fetch_Settings = async () => {

            try {
                
                const response = await API.get("/settings/all");

                setReservationDuration(response.data.settings.duration);
                setReserve_timer(response.data.settings.timer);

            } catch (error) {
                console.error("Failed to fetch reservation settings:", error);
            }
        }

        fetch_Settings();
    }, []);

    useEffect(() => {

        if (!my_Reservation?.reservedAt) {
            setSeconds(0);
            return;
        }

        if(!reserve_timer){
            setSeconds(0);
            return;
        }

        const expiry =
            new Date(my_Reservation.reservedAt).getTime() +
             reservationDuration* 60 * 1000;

        let interval: ReturnType<typeof setInterval>;

        let refreshed = false;

        const updateTimer = () => {

            const remaining = Math.max(
                0,
                Math.floor((expiry - Date.now()) / 1000)
            );

            setSeconds(remaining);

            if (remaining === 0 && !refreshed) {

                refreshed = true;

                clearInterval(interval);

                fetchMachines();
            }
        };

        updateTimer();

        interval = setInterval(updateTimer, 1000);

        return () => {
            clearInterval(interval);
        };

    }, [
        my_Reservation?.id,
        my_Reservation?.reservedAt,
        reservationDuration
    ]);

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    const formatted_Time =
        `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;

    return (

        <div className="p-8">

            <div className="mb-8 flex items-center justify-between">

                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        All Machines
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Check the current status of all machines.
                    </p>
                </div>

                <button
                    onClick={fetchMachines}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                    Refresh
                </button>

            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8 shadow-sm">

                <div className="flex items-center justify-between flex-wrap gap-4">

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                            Machine Reservation
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            Join the waiting queue to get notified when a washing machine becomes available.
                        </p>
                    </div>

                    <button
                        onClick={handle_join_queue}
                        disabled={joining || isJoined}
                        className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {joining
                            ? "Joining..."
                            : isJoined
                            ? "Already Joined"
                            : "Join Waiting Queue"}
                    </button>

                </div>

                {message && (
                    <p className="text-sm text-blue-600 mt-3">
                        {message}
                    </p>
                )}

            </div>

            {my_Reservation && (

                <div className="bg-white border border-amber-200 rounded-xl p-6 mb-8 shadow-sm">

                    <div className="flex items-center justify-between mb-4">

                        <h3 className="text-lg font-semibold text-gray-800">
                            My Reservation
                        </h3>

                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full">
                            RESERVED
                        </span>

                    </div>

                    <h2 className="text-2xl font-bold text-gray-800">
                        {my_Reservation.name}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Your washing machine has been allocated successfully.
                    </p>

                    <div className="mt-5">

                        {reserve_timer ? (

                            <>
                                <p className="text-sm text-gray-500 mb-2">
                                    Time remaining to start your cycle
                                </p>

                                <p className="text-3xl font-bold text-amber-600 tabular-nums">
                                    {formatted_Time}
                                </p>

                                {seconds === 0 && (

                                    <p className="text-sm text-red-600 mt-2">
                                        Reservation time expired or is being updated
                                    </p>
                                )}
                            </>
                        ) : (

                            <p className="text-sm text-green-600 font-medium">
                                Reservation timer is OFF. Your reservation will not expire automatically.
                            </p>
                        )}
                    </div>

                    <div className="mt-6">

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Washing Duration
                        </label>

                        <select 
                            value={duration}
                            onChange={(e) => setDuration(Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={1}>1 Minutes</option>
                            <option value={15}>15 Minutes</option>
                            <option value={30}>30 Minutes</option>
                            <option value={45}>45 Minutes</option>
                            <option value={60}>60 Minutes</option>
                        </select>

                        <button
                            onClick={handle_start_cycle}
                            disabled={cycle || (reserve_timer && seconds === 0)}
                            className="w-full mt-4 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {cycle ? "Starting Cycle..." : "Start Washing Cycle"}
                        </button>
                    </div>

                </div>
            )}

            {loading && (
                <p className="text-gray-500">
                    Loading machines...
                </p>
            )}

            {!loading && error && (
                <div className="text-red-600">
                    <p>{error}</p>

                    <button
                        onClick={fetchMachines}
                        className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && (

                machines.length === 0 ? (

                    <p className="text-gray-500">
                        No machines found.
                    </p>

                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

                        {machines.map((machine) => (

                            <Machine_Card
                                key={machine.id}
                                machine_name={machine.name}
                                status={machine.status}
                                reservedBy={machine.reservedBy ?? null}
                            />

                        ))}

                    </div>

                )

            )}

        </div>
    );
}


