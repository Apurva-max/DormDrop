
import React, { useEffect } from "react";

import Toast from "./Toast";

import type { Toast_Type } from "./Toast";

export interface Toast_Data {
    id: number;
    title: string;
    message: string;
    type: Toast_Type;
}

interface Container_Props {
    toasts: Toast_Data[];
    setToasts: React.Dispatch<
        React.SetStateAction<Toast_Data[]>
    >;
}

export default function ToastContainer({
    toasts,
    setToasts
}: Container_Props) {

    const remove_Toast = (id: number) => {
        setToasts((prev) =>
            prev.filter((toast) => toast.id !== id)
        );
    };

    useEffect(() => {

        const timers = toasts.map((toast) => {

            return setTimeout(() => {
                remove_Toast(toast.id);
            }, 5000);

        });

        return () => {
            timers.forEach((timer) => clearTimeout(timer));
        };

    }, [toasts]);

    return (
        <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">

            {toasts.slice(0, 3).map((toast) => (

                <Toast
                    key={toast.id}
                    title={toast.title}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => remove_Toast(toast.id)}
                />

            ))}

        </div>
    );
}
