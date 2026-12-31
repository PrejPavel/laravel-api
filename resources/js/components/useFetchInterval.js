import {useEffect, useState} from "react";

//TODO: add default parameter for time or make it so its not used if not supplied
const useFetchInterval = (url, time ) => {
    const [data,setData] = useState(null);
    const [error, setError] = useState(null);
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(Boolean(url));

    useEffect(() => {
        //Something so that we wont create memory leaks if we were to cancel
        const controller = new AbortController();

        const fetchData = async () => {
            try {
                if (!url) { return }
                const response = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    },
                    signal: controller.signal
                });
                setStatus(response.status);
                if (!response.ok) {
                    throw new Error(`HTTP Error: ${response.status}`);
                }
                const data = await response.json();
                if (data && data.success !== undefined) {
                    if (!data.success) {
                        throw new Error(data.error || "Chyba zdroje dat");
                    }
                    setData(data.data ?? []);
                } else if (data) {
                    setData(data);
                }
                setError(null);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.error(err);
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }
        fetchData();
        const interval = setInterval(() => {
            fetchData();
        }, time || 5*60*1000) //5*60 * 1000
        return () => {
            clearInterval(interval);
            controller.abort();
        };
    }, [url, time]);

    return {data, loading, error, status};
};

export default useFetchInterval;
