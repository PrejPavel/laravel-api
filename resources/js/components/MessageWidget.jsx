import {useEffect, useState} from "react";

//TODO: periodically fetch messages i guess
export default function MessageWidget({token}) {
    const [messages, setMessage] = useState([]);
    //const [messageToDisplay, setMessageToDisplay] = useState(null);

    useEffect(() => {
        const fetchMessage = async () => {
            try {
                const response = await fetch(`/ api/player/${token}/messages`, {
                   method: "GET",
                   headers: {
                       "Content-Type": "application/json",
                       Accept: "application/json",
                   }
                });
                const data = await response.json();
                console.log(data);
                setMessage(data);
            } catch (error) {
                console.error(error);
            }
        }
        fetchMessage();
    }, [token]);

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
