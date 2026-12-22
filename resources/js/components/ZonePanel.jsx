/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { widgets } from "../widgets.js";
import {DraggableList} from "./ReorderingList.jsx";

//TODO: pokud je více jak 60 sekund přepočítat na minuty atd

export default function ZonePanel({ selectedZoneId, layoutRef, onItemsChange }) {
    const [items, setItems] = useState([]);
    const [widgetKey, setWidgetKey] = useState(Object.keys(widgets)[0]); // co je toto
    const [seconds, setSeconds] = useState(5);
    const [textValue, setTextValue] = useState("");
    const [editing, setEditing] = useState(null);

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

    //TODO: rename everything so that it will be easier to understand the code
    const handleAdd = (e) => {
        e.preventDefault();
        const cfg = widgets[widgetKey];
        if (!cfg) return;

        let baseProps;
        if (editing !== null) {
            baseProps = items[editing].props;
        } else {
            baseProps = cfg.defaultProps;
        }

        // Zkopírujeme výchozí props (nový objekt, ne reference)
        const newProps = structuredClone({ ...baseProps });
        if (widgetKey === "text") {
            newProps.text = textValue;
        }

        const newItem = {
            widget: widgetKey,
            seconds: seconds,
            props: newProps
        };

        let updatedItems;
        if (editing !== null) {
            updatedItems = items.map((item, idx) => idx === editing ? newItem : item);
            setEditing(null);
        } else {
            //pridame item za existujici
            updatedItems = [...items, newItem];
        }
        setItems(updatedItems);

        // najde spravnou zonu podle selectedZoneId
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


    const handleReorder = (newOrder) => {
        setItems(newOrder);  //so react would rerender
        onItemsChange(selectedZoneId, newOrder);  //updating the grid in admin
    }

    const handleDelete = (indexToDel) => {
        //podtrzitko je kvuli tomu ze ignorujeme ten parametr,p proste to nechceme tak to tam nedam
        const updatedItems = items.filter((_,idx) => idx !== indexToDel)
        setItems(updatedItems);

        const zone = layoutRef.current.children.find((child) => String(child.id) === String(selectedZoneId));
        if (zone) {
            if (!zone.props) zone.props = {};
            zone.props.items = updatedItems;
        }

        onItemsChange(selectedZoneId, updatedItems);
    };

    const handleEdit = (indexToEdit) => {
        setEditing(indexToEdit);
        const editingItem = items[indexToEdit];
        console.log(editingItem);
        setWidgetKey(editingItem.widget);
        setSeconds(editingItem.seconds);
        if (editingItem.props?.text) {
            setTextValue(editingItem.props.text);
        } else {
            setTextValue("");
        }

    }

    //TODO: proc davam typ button jsem zapomenl
    //todo: muzeme autogenerovat inputy ????????????????????????????????????????

        return (
            <div style={{ width: "300px", padding: "16px", border: "1px solid #ccc" }}>
                <h3>Vybraná zóna: {selectedZoneId}</h3>

                {items.length === 0 ? (
                    <p>Zatím žádné položky</p>
                ) : (
                    <DraggableList
                        items={items}
                        onReorder={handleReorder}
                        renderItem={(item, idx) => (
                            <>
                                <strong>{widgets[item.widget]?.label || item.widget}</strong> ({item.seconds} s)
                                {item.props?.text ? ` – "${item.props.text}"` : ""}
                                <button type="button" onClick={() => handleDelete(idx)}>
                                    DELETE
                                </button>
                                <button type="button" onClick={() => handleEdit(idx)}>
                                    EDIT
                                </button>
                            </>
                        )}
                    />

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

                    <button type="submit">{editing !== null ? "Edituj item" : "Pridej item"}</button>
                </form>
            </div>
        );
    }
