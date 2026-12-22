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

    //<p>{data?.AbsentTeachers?.[0]?.Entity?.Abbrev || "nevim"}</p>
    console.log("datalog:", data);
    return (
        <>
            <h1>Bakalari Widget</h1>
            <div><strong>Absent Teachers</strong></div>
            <div>{data?.AbsentTeachers.map((teach, index) => (
                <div key={index}>
                    <div>{teach.Entity.Name || "pomocTeach"}</div>
                </div>
            ))}</div>
            <div><strong>Absent Classes</strong></div>
            <div>{data?.AbsentClasses.map((classs, index) => (
                <div key={index}>
                    <div>{classs.Entity.Name || "pomocClass"}</div>
                </div>
            ))}</div>

        </>
    )
}
