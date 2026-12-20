import { Users } from "lucide-react";
import type { QueueEntry } from "../types/queue";

interface Queue_List_Prop {
    queue_users: QueueEntry[];
}

export default function Queue_List({ queue_users }: Queue_List_Prop) {

    return (

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">

            <div className="flex items-center justify-between mb-5">

                <div className="flex items-center gap-2">

                    <Users size={20} className="text-blue-600" />

                    <h2 className="text-lg font-semibold text-gray-800">
                        Waiting Queue
                    </h2>

                </div>

                <span className="text-sm text-gray-500">
                    {queue_users.length} Users
                </span>

            </div>

            {queue_users.length === 0 ? (

                <p className="text-sm text-gray-500 text-center py-6">
                    No users in the waiting queue
                </p>

            ) : (

                <div className="flex flex-col gap-3">

                    {queue_users.map((user, index) => (

                        <div
                            key={user.id}
                            className="flex items-center justify-between border-b border-gray-100 pb-3"
                        >

                            <div className="flex items-center gap-3">

                                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">

                                    <span className="text-sm font-semibold text-blue-600">
                                        {index + 1}
                                    </span>

                                </div>

                                <div>

                                    <p className="text-sm font-medium text-gray-800">
                                        {user.userName}
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Joined {new Date(user.createdAt).toLocaleString()}
                                    </p>

                                </div>

                            </div>

                            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                                Waiting
                            </span>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}


