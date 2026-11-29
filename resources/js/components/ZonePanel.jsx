/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { widgets } from "../widgets.js";

//TODO: pokud je více jak 60 sekund přepočítat na minuty atd

export default function ZonePanel({ selectedZoneId, layoutRef, onItemsChange }) {
    const [items, setItems] = useState([]);
    const [widgetKey, setWidgetKey] = useState(Object.keys(widgets)[0]); // co je toto
    const [seconds, setSeconds] = useState(5);
    const [textValue, setTextValue] = useState("");

    // Při kliknutí na jinou zónu načteme její aktuální items z layoutRef
    useEffect(() => {
        if (!selectedZoneId || !layoutRef.current) {
            setItems([]);
            return;
        }
        const zone = layoutRef.current.children.find(
            (child) => String(child.id) === String(selectedZoneId)
        );
        setItems(zone?.props?.items ? [...zone.props.items] : []);
    }, [selectedZoneId, layoutRef]);

    if (!selectedZoneId) {
        return (
            <div style={{ width: "300px", padding: "16px", border: "1px solid #ccc" }}>
                <p>Klikni na zónu v mřížce pro úpravu položek.</p>
            </div>
        );
    }

    const handleAdd = (e) => {
        e.preventDefault();
        const cfg = widgets[widgetKey];
        if (!cfg) return;

        // Zkopírujeme výchozí props (nový objekt, ne reference)
        const newProps = structuredClone({ ...cfg.defaultProps });
        if (widgetKey === "text") {
            newProps.text = textValue;
        }

        const newItem = {
            widget: widgetKey,
            seconds: seconds,
            props: newProps
        };

        const updatedItems = [...items, newItem];
        setItems(updatedItems);

        // Zápis na stejné místo v layoutRef, odkud čte handleSave
        const zone = layoutRef.current.children.find(
            (child) => String(child.id) === String(selectedZoneId)
        );
        if (zone) {
            if (!zone.props) zone.props = {};
            zone.props.items = updatedItems;
        }
        onItemsChange?.(selectedZoneId, updatedItems);
        setTextValue("");
    };

    return (
        <div style={{ width: "300px", padding: "16px", border: "1px solid #ccc" }}>
            <h3>Vybraná zóna: {selectedZoneId}</h3>

            {items.length === 0 ? (
                <p>Zatím žádné položky</p>
            ) : (
                <ul>
                    {items.map((item, idx) => (
                        <li key={idx}>
                            <strong>{widgets[item.widget]?.label || item.widget}</strong> ({item.seconds} s)
                            {item.props?.text ? ` – "${item.props.text}"` : ""}
                        </li>
                    ))}
                </ul>
            )}

            <hr />

            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <label>
                    Modul:
                    <select
                        value={widgetKey}
                        onChange={(e) => {
                            const nextKey = e.target.value;
                            setWidgetKey(nextKey);
                            setSeconds(widgets[nextKey]?.defaultSeconds || 5);
                        }}
                    >
                        {Object.entries(widgets).map(([key, cfg]) => (
                            <option key={key} value={key}>
                                {cfg.label}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Sekundy:
                    <input
                        type="number"
                        min={1}
                        value={seconds}
                        onChange={(e) => setSeconds(Number(e.target.value))}
                    />
                </label>

                {widgetKey === "text" && (
                    <label>
                        Text:
                        <input
                            type="text"
                            value={textValue}
                            onChange={(e) => setTextValue(e.target.value)}
                            placeholder="Zadej text..."
                        />
                    </label>
                )}

                <button type="submit">Přidat položku</button>
            </form>
        </div>
    );
}
