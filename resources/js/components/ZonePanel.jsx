/* eslint-disable react/prop-types */
import {useEffect, useState} from "react";
import { widgets } from "../widgets.js";
import { DraggableList } from "./ReorderingList.jsx";

//TODO: pokud je více jak 60 sekund přepočítat na minuty atd

const FIRST_KEY = Object.keys(widgets)[0];
const PANEL_STYLE = { width: "300px", padding: "16px", border: "1px solid #ccc" };

// Hodnoty formuláře: z uložených props, jinak default z widgets.js
function getFormValues(widgetKey, props = {}) {
    const fields = widgets[widgetKey]?.fields ?? {};
    return Object.fromEntries(
        Object.entries(fields).map(([name, field]) => [
            name,
            props[name] ?? field.default ?? (field.type === "checkbox" ? false : "")
            // ^ aby ve formuláři nebylo undefined
        ])
    );
}

// Props, které se uloží do položky
function buildProps(widgetKey, values) {
    const props = {};
    Object.entries(widgets[widgetKey].fields ?? {}).forEach(([name, field]) => {
        const value = field.editable === false ? field.default : values[name];
        if (value === undefined || value === "") return;
        props[name] = field.type === "number" ? Number(value) : value;  //? necessary ?
    });
    return props;
}

function FieldInput({ field, value, onChange }) {
    const common = {
        disabled: field.disabled,
        required: field.required
    };

    if (field.type === "checkbox") {
        // required by u checkboxu vynucovalo zaškrtnutí, proto jen disabled
        return (
            <input type="checkbox" disabled={field.disabled} checked={Boolean(value)}
                   onChange={(e) => onChange(e.target.checked)} />
        );
    }

    if (field.type === "select") {
        return (
            <select {...common} value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="">-- vyber --</option>
                {field.options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        );
    }

    if (field.type === "textarea") {
        return (
            <textarea {...common} value={value} onChange={(e) => onChange(e.target.value)}>

            </textarea>
        )
    }

    return (
        <input {...common} type={field.type} value={value} placeholder={field.placeholder}
               min={field.min} max={field.max}
               onChange={(e) => onChange(e.target.value)} />
    );
}

export default function ZonePanel({ selectedZoneId, layoutRef, onItemsChange }) {
    const [items, setItems] = useState([]);
    const [widgetKey, setWidgetKey] = useState(FIRST_KEY); // který modul je vybraný v selectu
    const [seconds, setSeconds] = useState(widgets[FIRST_KEY].defaultSeconds);
    const [values, setValues] = useState(() => getFormValues(FIRST_KEY));
    const [editing, setEditing] = useState(null); // index upravované položky

    const findZone = () =>
        layoutRef.current?.children.find((child) => String(child.id) === String(selectedZoneId));

    const resetForm = (key) => {
        setEditing(null);
        setWidgetKey(key);
        setSeconds(widgets[key]?.defaultSeconds ?? 5);
        setValues(getFormValues(key));
    };

    // Při kliknutí na jinou zónu načteme její položky a vyčistíme formulář
    useEffect(() => {
        // ? cant we replace this line with findZone ?
        const zone = layoutRef.current?.children.find(
            (child) => String(child.id) === String(selectedZoneId)
        );
        setItems(zone?.props?.items ? [...zone.props.items] : []);
        resetForm(FIRST_KEY);
        /*
        setEditing(null); // ? why are we not using resetForm ?
        setWidgetKey(FIRST_KEY);
        setSeconds(widgets[FIRST_KEY].defaultSeconds);
        setValues(getFormValues(FIRST_KEY));
         */
    }, [selectedZoneId, layoutRef]);

    if (!selectedZoneId) {
        return (
            <div style={PANEL_STYLE}>
                <p>Klikni na zónu v mřížce pro úpravu položek.</p>
            </div>
        );
    }

    // Jediné místo, kde se mění položky zóny
    const commitItems = (updatedItems) => {
        setItems(updatedItems);
        const zone = findZone();
        if (zone) zone.props = { ...zone.props, items: updatedItems };
        onItemsChange?.(selectedZoneId, updatedItems); // Oznámí rodiči že byly items změněny pro rerender
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const cfg = widgets[widgetKey];
        if (!cfg || (cfg.disabled && editing === null)) return;

        const newItem = { widget: widgetKey, seconds, props: buildProps(widgetKey, values) };
        commitItems(
            editing !== null
                ? items.map((item, idx) => (idx === editing ? newItem : item))
                : [...items, newItem]
        );
        resetForm(widgetKey);
    };

    // Po změně pořadí nebo smazání by index v `editing` ukazoval jinam
    const handleReorder = (newOrder) => {
        commitItems(newOrder);
        resetForm(widgetKey);
    };

    const handleDelete = (indexToDelete) => {
        commitItems(items.filter((_, idx) => idx !== indexToDelete));
        resetForm(widgetKey);
    };

    const handleEdit = (indexToEdit) => {
        const item = items[indexToEdit];
        setEditing(indexToEdit);
        setWidgetKey(item.widget);
        setSeconds(item.seconds);
        setValues(getFormValues(item.widget, item.props));
    };

    const describe = (item) =>
        Object.entries(widgets[item.widget]?.fields ?? {})
            // Odfiltruje fields, která nejsou editable nebo jsou undefined
            .filter(([name, field]) => field.editable !== false && item.props?.[name] !== undefined)
            .map(([name, field]) => `${field.label}: ${item.props[name]}`)
            .join(", ");

    const fields = Object.entries(widgets[widgetKey]?.fields ?? {})
        .filter(([, field]) => field.editable !== false);

    return (
        <div style={PANEL_STYLE}>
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
                            {describe(item) && ` – ${describe(item)}`}
                            {/* type="button": tlačítko jen klikne, neodesílá formulář */}
                            <button type="button" onClick={() => handleDelete(idx)}>Smazat</button>
                            <button type="button" disabled={!widgets[item.widget]}
                                    onClick={() => handleEdit(idx)}>Upravit</button>
                        </>
                    )}
                />
            )}

            <hr />

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <label>
                    Modul:
                    <select
                        value={widgetKey}
                        onChange={(e) => {
                            const key = e.target.value;
                            setWidgetKey(key);
                            setSeconds(widgets[key].defaultSeconds);
                            setValues(getFormValues(key));
                        }}
                    >
                        {Object.entries(widgets).map(([key, cfg]) => (
                            <option key={key} value={key} disabled={cfg.disabled}>{cfg.label}</option>
                        ))}
                    </select>
                </label>

                <label>
                    Sekundy:
                    <input type="number" min={1} required value={seconds}
                           onChange={(e) => setSeconds(e.target.value === "" ? "" : Number(e.target.value))} />
                </label>

                {fields.map(([name, field]) => (
                    <label key={`${widgetKey}-${name}`}>
                        {field.label}:
                        <FieldInput
                            field={field}
                            value={values[name] ?? ""}
                            onChange={(value) => setValues((prev) => ({ ...prev, [name]: value }))}
                        />
                    </label>
                ))}

                <button type="submit">{editing !== null ? "Uložit položku" : "Přidat položku"}</button>
                {editing !== null && (
                    <button type="button" onClick={() => resetForm(widgetKey)}>Zrušit úpravu</button>
                )}
            </form>
        </div>
    );
}
