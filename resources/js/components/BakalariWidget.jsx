import {useEffect, useState} from "react";
import useFetchInterval from "@/components/useFetchInterval.js";

//TODO: map
export default function BakalariWidget() {

    //12 hours 60*1000*60*12
    const {data, loading, error } = useFetchInterval("/api/sources/bakalari", 1000*60*10);

    if (loading) {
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

    console.log("datalog:", data);
    return (
        <>
            <h1>Bakalari Widget</h1>
            <p>{data?.AbsentTeachers?.[0]?.Entity?.Abbrev || "nevim"}</p>
        </>
    )
}
