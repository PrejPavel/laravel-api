import {useState, useEffect} from "react";
import useFetchInterval from "@/components/useFetchInterval.js";


const spanStyle = {
    fontWeight: "bold",
}

//TODO: Limit pouze na jidla v tomto tydnu nebo dnu
//TODO: Caching
export default function LunchWidget({fetchUrl, numberOfDays}) {

    const {data, loading, error} = useFetchInterval(fetchUrl, 5*60*10000);
    console.log(data);

    if (fetchUrl === undefined) {
        return (
            <div style={spanStyle} className="LunchWidget">ERROR: NENÍ URL</div>
        )
    }
    if(loading) {
        return (
            <div>Loading</div>
        )
    }

    if (error) {
        return (
            <div className="LunchWidget">
                <h1>ERROR: {error}</h1>
            </div>
        )
    }

    const lunches = data?.slice(0, numberOfDays).map((lunch, lIndex) => (
        <div key={lIndex}>
            <h3>{lunch.day}</h3>
            <ul>
                {lunch.types.map((type, typeIndex) => (
                    <li key={typeIndex}>
                        <span style={spanStyle}>{type + ": "}</span>
                        <span>{lunch.meals[typeIndex]}</span>
                    </li>
                ))}
            </ul>
        </div>
    ))

    return (
        <div className="LunchWidget">
            <div>
                {loading ? <h1>Loading</h1> : lunches}
            </div>
        </div>
    )
}
