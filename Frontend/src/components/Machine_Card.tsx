import { WashingMachine } from "lucide-react";

type MachineStatus = "AVAILABLE" | "RUNNING" | "RESERVED";

interface Machine_Card_Prop {
    machine_name: string;
    status: MachineStatus;
    reservedBy: string | null;
}

export default function Machine_Card({
    machine_name,
    status,
    reservedBy
}: Machine_Card_Prop) {

    return (
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">

            <div className="flex items-center justify-between mb-4">

                <h3 className="text-lg font-semibold text-gray-800">
                    {machine_name}
                </h3>

                <span className={`text-xs font-semibold px-3 py-1 rounded-full
                    ${status === "AVAILABLE"
                        ? "bg-green-100 text-green-700"
                        : status === "RUNNING"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                    {status}
                </span>

            </div>

            <div className="flex items-center gap-3 mb-5">

                <div className="p-3 bg-gray-100 rounded-lg">
                    <WashingMachine size={28} className="text-gray-600" />
                </div>

                <div>
                    <p className="text-sm font-medium text-gray-800">
                        {status === "AVAILABLE"
                            ? "Ready to use"
                            : status === "RUNNING"
                            ? "Washing in Progress"
                            : "Reserved"}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                        Machine Status
                    </p>
                </div>

            </div>

            <div className="border-t border-gray-200 pt-3 flex justify-between">

                <p className="text-sm text-gray-500">
                    Reserved By
                </p>

                <p className="text-sm font-medium text-gray-800">
                    {reservedBy || "-"}
                </p>

            </div>

        </div>
    );
}
