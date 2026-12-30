import {useEffect, useState} from "react";
import useFetchInterval from "@/components/useFetchInterval.js";

//TODO: periodically fetch messages i guess
export default function MessageWidget({token}) {

    //If the token doesnt exist it will fail, it would before with just the url as the parameter
    const url = token ? `/api/player/${token}/messages` : null;
    const {data: messages, loading, error} = useFetchInterval(url, 15*1000*60 ); //TODO: Změnit čas

    let messageToDisplay = null;
    if (messages && messages.length > 0) {
        messages.forEach((msg) => {
            if (messageToDisplay === null || msg.priority < messageToDisplay.priority) {
                messageToDisplay = msg;
            }
        });
    }
    if (!messageToDisplay)
        return null;

    let style = {
        backgroundColor: "#03fcb1",
        border: "solid 2px black"
    }
    if (messageToDisplay.priority === 0) {
        style = {
            ...style,
            color: "#648279",
            position: "fixed",  //musí  mít postiion jineak nebude fungovat zindex
            zIndex: 999,
            width: "100vw",
            height: "100vh",
            top: 0,left: 0, right: 0, bottom: 0,
            display: "flex", justifyContent: "center", alignItems: "center"
        }
    }

    /*
    return (
        <>
            <div style={style}>{message.map((message, id) => (
                <div key={id}>
                    <div>{message.body}</div>
                </div>
            ))}</div>
        </>
    )*/
    return (
        <div style={style}>
            <div>{messageToDisplay.body}</div>
        </div>
    )
}
