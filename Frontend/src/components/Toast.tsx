import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export type Toast_Type = "success" | "warning"| "info";

interface Toast_Props {
    title: string;
    message: string;
    type: Toast_Type;
    onClose: () => void;
}

export default function Toast({
    title,
    message,
    type,
    onClose
}: Toast_Props) {

    return (

        <div className="bg-white w-80 p-4 rounded-xl shadow-lg border border-gray-200 flex items-center gap-3">

            <div className={`p-2 rounded-lg ${
                type === "success"
                ? "bg-gray-100 text-green-600"
                : type === "warning"
                ? "bg-amber-100 text-amber-600"
                : "bg-blue-100 text-blue-600"
            }`}>
                {type === "success" ? (
                    <CheckCircle size={20}/>
                ): type === "warning" ? (
                    <AlertCircle size={20}/>
                ) : (
                    <Info size={20}/>
                )}
            </div>

            <div className="flex-1">
                <h3 className="text-sm font-semibold text-gray-800">
                    {title}
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                    {message}
                </p>
            </div>

            <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-700"
            >
                <X size={18}/>
            </button>
        </div>
    )
}