import {useEffect, useState} from "react";
import useFetchInterval from "@/components/useFetchInterval.js";

//TODO: think about the limit in the adapter
export default function RssNewsWidget() {

    //TODO: item má props a props jsou uložené v layoutu, jak udělat střídání těch novinek
    //items zůstane null, když je odpověď ok, ale není to pole, a items.map spadne. Co by tam mělo být výchozí?
    // Když fetch selže po úspěšném načtení, uživatel dostane chybu místo posledních dat. setError(null) na začátku fetche to navíc na chvíli maže. Pravidlo z Playeru: chyba se ukáže jen tehdy, když data ještě nejsou.
    // Při !response.ok se nic neděje, takže se nikdy nenastaví error, a widget ukáže prázdno.
    const {data, loading, error} = useFetchInterval("/api/sources/news", 1000*60*15);


    console.log(data);

    if (loading === true) {
        return ( <div>LOADING</div> );
    }

    if (error) {
        console.log("NEWS ERROR:", error.message);
        //return ( <div>ERROR: {error.message}</div> );
    }

    return (
        <>
            {data?.map((item, index) => (
                <div key={index}>
                    <h3>{item.title}</h3>
                    <div style={{whiteSpace: "pre-line"}}>{item.description}</div>
                </div>
            ))}
        </>
    )
}
