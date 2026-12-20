import Notification from '../components/Notification'
import { useState, useEffect } from 'react';
import { useNotifications } from '../context/Notification_Context';
import API from '../services/api';

export default function Notifications() {

    const {
        notifications,
        setNotifications,
        fetchNotifications
    } = useNotifications();

    const [loading, setLoading] = useState(false);
    const [delete_id, setDelete_id] = useState<number | null>(null);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handle_delete = async (id: number) => {

        try {
            
            setDelete_id(id);

            await API.delete(`/notifications/${id}`);

            setNotifications((prev) =>
                prev.filter((item) => item.id !== id)
            )

        } catch (error) {

            console.error("Unable to delete notification:", error);

            alert("Failed to delete notifications");
            
        } finally {

            setDelete_id(null);
        }
    }

    const clear_all = async () => {
        try {
            
            setLoading(true);

            await API.delete('/notifications/all');

            setNotifications([]);

        } catch (error) {

            console.error("Unable to clear notifications:", error);

            alert("Failed to clear notifications.")
            
        } finally {
            setLoading(false);
        }
    }

    const mark_read = async (id: number) => {

        try {
            
            await API.patch(`/notifications/${id}/read`);

            setNotifications((prev) => prev.map((item) => item.id === id ? {...item, isRead: true} : item))

        } catch (error) {
            console.error("Unable to mark notifications ar read:", error);

            alert("Failed to mark notifications")
        }
    }

    return (

        <div className='p-8'>

            <div className='flex justify-between items-center mb-6'>

                <div>
                    <h1 className='text-2xl font-semibold text-gray-800'>
                        Notifications
                    </h1>

                    <p className='text-sm text-gray-500 mt-1'>
                        Stay updated with your laundary activity.
                    </p>
                </div>

                {notifications.length > 0 && (

                    <button 
                        onClick={clear_all}
                        disabled={loading}
                        className='text-sm text-red-500 hover:text-red-700 font-medium'
                    >
                        {loading ? "Clearning..." : "Clear All"}
                    </button>
                )}
            </div>

            <div className='space-y-4'>

                {notifications.length === 0 ? (

                    <div className='bg-white rounded-xl border border-gray-200 p-10 text-center'>
                        <p className='text-gray-500'>
                            No Notifications yet.
                        </p>
                    </div>
                ) : (
                    notifications.map((item) => (

                        <Notification
                            key={item.id} 
                            title={item.title}
                            message={item.message}
                            time={item.time}
                            type={item.type}
                            isRead={item.isRead}
                            onDelete={() => handle_delete(item.id)}
                            markRead={() => mark_read(item.id)}
                        />
                    ))
                )}
            </div>
        </div>
    )
}

