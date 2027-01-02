/* eslint-disable react/prop-types */
import { widgets } from "../widgets.js";
import {useEffect, useId, useState} from "react";

export default function Zone({ items = [], zoneId, onSelect }) {
    const [index, setIndex] = useState(0);

    const safeIndex = items && index >= items.length ? 0 : index;
    const item = items?.[safeIndex];
    const Widget = item ? widgets[item.widget]?.component : undefined;
    const scope = "z" + useId().replace(/[^a-zA-Z0-9_-]/g, ""); //INFO: Je možno nahradit ID widgetu, ale musel by se passovat jako prop
    //TODO: kontrola jestli je ta poznámka výhodná
    const handleClick = (e) => {
        if (e.currentTarget.closest(".ui-draggable-dragging")) return;
        document.querySelectorAll(".zone-selected").forEach((element) => {
            element.classList.remove("zone-selected");
        });
        e.currentTarget.classList.add("zone-selected");

        if (onSelect) {
            onSelect(zoneId);
        }
    };

    useEffect(() => {
        if (!items || items.length < 2 || !item) return;
        const duration = Math.max(1, Number(item.seconds) || 5);
        const interval = setInterval(() => {
            setIndex((prev) => (prev >= items.length - 1 ? 0 : prev + 1));
        }, duration * 1000);
        return () => clearInterval(interval);
    }, [safeIndex, items, item]);

    return (
        <div
            onClick={handleClick}
            style={{ width: "100%", height: "100%", cursor: "pointer", boxSizing: "border-box", scrollbarWidth: "none" }}
        >
            {!items || !items.length ? (
                <div style={{
                    width: "100%",
                    height: "100%",
                    border: "2px dashed #64748b",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748b",
                    fontSize: "0.9rem"}}>Prázdná zóna (klikni pro přidání obsahu)</div>
            ) : !Widget ? (
                <div>ERROR 404: {item.widget} </div>
            ) : (
                <div className={`widget widget-${item.widget} ${item.props?.className ?? ""} ${scope}`}
                     style={{ width: "100%", height: "100%", scrollbarWidth: "none", msOverflowStyle: "none" }}>
                    {item.props?.css && <style>{`.${scope} { ${item.props.css} }`}</style>}
                    <Widget {...item.props} />
                </div>
            )}
        </div>
    );
}
