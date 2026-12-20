
import { useEffect } from "react";

import {
    WashingMachine,
    CheckCircle,
    RefreshCcw,
    Clock
} from "lucide-react";

import StatCard from "../components/StatCard";
import Machine_Card from "../components/Machine_Card";
import Queue_List from "../components/Queue_List";

import useMachines from "../hooks/useMachines";
import useQueue from "../hooks/useQueue";
import {socket} from "../services/socket";

export default function Dashboard() {

    const {
        machines,
        loading,
        error,
        fetchMachines
    } = useMachines();

    const {
      queue,
      loading: queueLoading,
      error: queueError,
      fetchQuery
    } = useQueue();

    useEffect(() => {

      const machine_update = () => {
        fetchMachines();
        fetchQuery();
      }

      socket.on("machine:allocated", machine_update);

      socket.on("machine:available", machine_update);

      socket.on("machine:running", machine_update);

      socket.on("queue:updated", fetchQuery);

      return () => {
        socket.off("machine:allocated", machine_update);
        socket.off("machine:available", machine_update);
        socket.off("machine:running", machine_update);
        socket.off("queue:updated", fetchQuery);
      }
    }, []);

    const totalMachines = machines.length;

    const available_Count = machines.filter(
        (machine) => machine.status === "AVAILABLE"
    ).length;

    const running_Count = machines.filter(
        (machine) => machine.status === "RUNNING"
    ).length;

    const reserved_Count = machines.filter(
        (machine) => machine.status === "RESERVED"
    ).length;

    return (

        <div className="p-6 md:p-8 min-h-full">

            <div className="mb-8">

                <h2 className="text-2xl font-bold text-gray-800">
                    Dashboard Overview
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                    Monitor your laundry machines and waiting queue.
                </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                <StatCard
                    title="Total Machines"
                    value={totalMachines}
                    description="All Machines"
                    icon={<WashingMachine size={20} />}
                    iconColor="bg-blue-100 text-blue-600"
                />

                <StatCard
                    title="Available"
                    value={available_Count}
                    description="Ready to use"
                    icon={<CheckCircle size={20} />}
                    iconColor="bg-green-100 text-green-600"
                />

                <StatCard
                    title="Running"
                    value={running_Count}
                    description="Currently washing"
                    icon={<RefreshCcw size={20} />}
                    iconColor="bg-blue-100 text-blue-600"
                />

                <StatCard
                    title="Reserved"
                    value={reserved_Count}
                    description="Waiting to start"
                    icon={<Clock size={20} />}
                    iconColor="bg-amber-100 text-amber-600"
                />

            </div>

            <div className="grid grid-cols-1 2xl:grid-cols-3 gap-6">

                <div className="2xl:col-span-2">

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="text-lg font-semibold text-gray-800">
                                Machine Status
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Overview of all washing machines.
                            </p>
                        </div>

                        <button
                            onClick={fetchMachines}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                            Refresh
                        </button>

                    </div>

                    {loading && (
                        <p className="text-gray-500 py-6">
                            Loading machines...
                        </p>
                    )}

                    {!loading && error && (

                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">

                            <p className="text-sm text-red-600">
                                {error}
                            </p>

                            <button
                                onClick={fetchMachines}
                                className="mt-3 text-sm text-blue-600 hover:underline"
                            >
                                Try Again
                            </button>

                        </div>

                    )}

                    {!loading && !error && (

                        machines.length === 0 ? (

                            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                                <p className="text-gray-500">
                                    No machines found.
                                </p>
                            </div>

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

                <div className="2xl:col-span-1">

                  <div className="flex items-center justify-between mb-5">

                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">
                        Waiting Queue
                      </h2>

                      <p className="text-sm text-gray-500 mt-1">
                        Users waiting for a washing Machine
                      </p>
                    </div>

                    <button
                      onClick={fetchQuery}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      Refresh
                    </button>
                  </div>

                  {queueLoading ? (
                    <p className="text-gray-500 py-6">
                      Loading queue...
                    </p>
                  ) : queueError ? (

                    <div className="bg-red-50 border border-red-200 rounded-l-lg p-4">
                      <p className="text-sm text-red-600">
                        {queueError}
                      </p>

                      <button
                        onClick={fetchQuery}
                        className="mt-3 text-sm text-blue-600 hover:underline"
                      >
                        Try Again
                      </button>
                    </div>
                  ): (
                    <Queue_List queue_users={queue}/>
                  )}
                </div>

            </div>

        </div>

    );

}



