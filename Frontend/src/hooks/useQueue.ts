import {useState, useEffect} from "react";
import API from "../services/api";
import type { QueueEntry } from "../types/queue";

export default function useQueue() {

    const [queue, setQueue] = useState<QueueEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchQuery = async () => {

        try {
            
            setLoading(true);
            setError("");

            const response = await API.get("/queue/all");

            setQueue(response.data.queue);

        } catch (error) {
            console.log(error);
            setError("Unable to fetch waiting queue");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchQuery();
    }, []);

    return {
        queue,
        loading,
        error,
        fetchQuery
    }
}