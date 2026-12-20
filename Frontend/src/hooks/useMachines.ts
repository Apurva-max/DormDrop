import React, { useEffect, useState } from "react";
import API from "../services/api";
import type { Machine } from "../types/machine";
import { socket } from "../services/socket";

export default function useMachines() {

    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMachines = async () => {
        try {
            setError("");

            const response = await API.get("/machines/all");

            setMachines(response.data.machines);

        } catch (error) {
            console.log(error);
            setError("Unable to fetch machines");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMachines();

        socket.connect();

        socket.on("machine:running", fetchMachines);
        socket.on("machine:completed", fetchMachines);
        socket.on("machine:available", fetchMachines);
        socket.on("machine:allocated", fetchMachines);

        return () => {
            socket.off("machine:running", fetchMachines);
            socket.off("machine:completed", fetchMachines);
            socket.off("machine:available", fetchMachines);
            socket.off("machine:allocated", fetchMachines);
        }
    }, []);

    return {
        machines,
        loading,
        error,
        fetchMachines
    };
}
