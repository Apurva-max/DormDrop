import { CheckCircle, AlertCircle, Info, Trash2, Mail } from 'lucide-react'

type Notification_type = "success" | "warning" | "info";

interface Notification_Prop {
    title: string,
    message: string,
    time: string,
    type: Notification_type,
    isRead: boolean,
    onDelete: () => void,
    markRead: () => void
}

export default function Notification({title, message, time, type, isRead, onDelete, markRead}: Notification_Prop) {
   return (

        <div className={`bg-white p-4 rounded-xl border flex items-start gap-3 ${
            isRead ? "border-gray-200" : "border-blue-200 bg-blue-50/30"
        }`}>

            <div className={`p-2 rounded-lg ${
                type === "success"
                    ? "bg-green-100 text-green-600"
                    : type === "warning"
                    ? "bg-amber-100 text-amber-600"
                    : "bg-blue-100 text-blue-600"
            }`}>

                {type === "success" ? (
                    <CheckCircle size={20} />
                ) : type === "warning" ? (
                    <AlertCircle size={20} />
                ) : (
                    <Info size={20} />
                )}

            </div>


            <div className="flex-1">

                <div className="flex items-center gap-2">

                    <h3 className="text-sm font-semibold text-gray-800">
                        {title}
                    </h3>

                    {!isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                    )}

                </div>

                <p className="text-sm text-gray-500 mt-1">
                    {message}
                </p>

                <p className="text-xs text-gray-400 mt-2">
                    {time}
                </p>

            </div>


            <div className="flex items-center gap-3">

                {!isRead && (

                    <button
                        onClick={markRead}
                        className="text-gray-400 hover:text-blue-600 transition"
                        title="Mark as read"
                    >
                        <Mail size={18} />
                    </button>

                )}

                <button
                    onClick={onDelete}
                    className="text-gray-400 hover:text-red-500 transition"
                    title="Delete notification"
                >
                    <Trash2 size={18} />
                </button>

            </div>

        </div>

    );
}

