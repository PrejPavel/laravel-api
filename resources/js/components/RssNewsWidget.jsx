import {useEffect, useState} from "react";

//TODO: think about the limit in the adapter
export default function RssNewsWidget() {
    const [items, setItems] = useState(null);
    const [error,setError] = useState(null);
    const [loading, setLoading] = useState(true);

    //TODO: item má props a props jsou uložené v layoutu, jak udělat střídání těch novinek
    //items zůstane null, když je odpověď ok, ale není to pole, a items.map spadne. Co by tam mělo být výchozí?
    // Když fetch selže po úspěšném načtení, uživatel dostane chybu místo posledních dat. setError(null) na začátku fetche to navíc na chvíli maže. Pravidlo z Playeru: chyba se ukáže jen tehdy, když data ještě nejsou.
    // Při !response.ok se nic neděje, takže se nikdy nenastaví error, a widget ukáže prázdno.

    useEffect(() => {
        const fetchNews = async () => {
            setError(null);
            try {
                const response = await fetch("/api/sources/news", {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        if (Array.isArray(data.data)) {
                            setItems(data.data);
                        }
                    } else {
                        if (Array.isArray(data)) {
                            setItems(data);
                        }
                    }
                }
            } catch (error) {
                console.log(error);
                setError(error);
            } finally {
                setLoading(false);
            }
        }
        fetchNews();
        const interval = setInterval(() => {
            fetchNews();
        }, 1000 * 60 * 15);
        return () => clearInterval(interval);
    }, []);
    console.log(items);

    if (loading === true) {
        return ( <div>LOADING</div> );
    }

    if (error) {
        return ( <div>ERROR: {error.message}</div> );
    }

    return (
        <>
            {items.map((item, index) => (
                <div key={index}>
                    <h3>{item.title}</h3>
                    <div style={{whiteSpace: "pre-line"}}>{item.description}</div>
                </div>
            ))}
        </>
    )
}
