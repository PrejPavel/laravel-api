import {GridStack} from "gridstack/dist/react";
import 'gridstack/dist/gridstack.min.css';
import "../../css/player.css"
import Zone from "./Zone.jsx";
import ClockWidget from "./ClockWidget.jsx";
import TextWidget from "./TextWidget.jsx";
import {useEffect, useMemo, useState} from "react";
import MessageWidget from "./MessageWidget.jsx";
import useFetchInterval from "./useFetchInterval.js";

const config = {Zone: Zone, ClockWidget: ClockWidget, TextWidget: TextWidget}; //je to vedle aby se pokaždné nevytvářel znova objekt
export default function Player() {
    //WARN: nedavat hooky mimo komponentu !!!
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    const url = token ? `/api/player/${token}` : null;
    const { data, error, status } = useFetchInterval(url, 30 * 1000);

    const key = token ? `layout-${token}` : null;
    const [bakcup] = useState(key ? localStorage.getItem(key) : null);

    const fresh = data?.grid_json ? JSON.stringify(data.grid_json) : null;
    const json = fresh ?? bakcup;
    const layout = useMemo(() => (json ? JSON.parse(json) : null), [json]);

    const playerOptions = useMemo(() => {
        if (!layout) return null;

        return {
            ...layout,
            staticGrid: true,
            disabledGrid: true,
            disableResize: true
        }
    }, [layout]);

    useEffect(() => {
        if (!key) return;
        try {
            if (status === 404 || status === 409) {
                localStorage.removeItem(key);
            } else if (fresh) {
                localStorage.setItem(key, fresh);
            }
        } catch (err) {
            console.warn("Zálohu layoutu se nepodařilo uložit", err);
        }
    }, [key, status, fresh]);

    if (!token) {
        return <div>V URL není Token</div>
    }
    const currentStatus = status;
    if (currentStatus === 404) {return <div>Layout nebyl nalezen {currentStatus}</div>;}
    if (currentStatus === 409) {return <div>Layout nebyl nastaven {currentStatus}</div>;}
    if (error && !layout) {
        return <div>Chyba {currentStatus ? currentStatus : "Chyba připojení"}</div>;
    }
    if (layout === null) {
        return <div><strong>Louding</strong></div>;
    }
    return (
        <>
            <GridStack key={JSON.stringify(layout)} options={playerOptions} components={config} />
            <MessageWidget token={token} />
        </>
    )

}
