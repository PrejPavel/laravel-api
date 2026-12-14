import {useEffect, useState} from "react";

const useFetchInterval = (url, time ) => {
    const [data,setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(Boolean(url));

    useEffect(() => {
        if (!url) {
            setLoading(false);
            return;
        }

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
                if (!response.ok) {
                    setData([]);
                    throw new Error(`HTTP Error: ${response.status}`);
                }
                const data = await response.json();
                if (data && data.success !== undefined) {
                    if (data.success && data.data) {
                        setData(data.data);
                    }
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
        }, time) //5*60 * 1000
        return () => {
            clearInterval(interval);
            controller.abort();
        };
    }, [url, time]);

    return {data, loading, error};
};

export default useFetchInterval;
