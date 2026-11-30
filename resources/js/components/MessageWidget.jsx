import {useEffect, useState} from "react";

//TODO: periodically fetch messages i guess
export default function MessageWidget({token}) {
    const [messages, setMessage] = useState([]);
    //const [messageToDisplay, setMessageToDisplay] = useState(null);

    useEffect(() => {
        const fetchMessage = async () => {
            try {
                const response = await fetch(`/api/player/${token}/messages`, {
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
            color: "#648279"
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
