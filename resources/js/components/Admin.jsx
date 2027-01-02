import Zone from "./Zone.jsx";
import {useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState} from "react";
import {GridStack, useGridStack} from "gridstack/dist/react";
import AddWidgetButton from "./AddWidgetButton.jsx";
import 'gridstack/dist/gridstack.min.css';
import ClockWidget from "./ClockWidget.jsx";
import TextWidget from "./TextWidget.jsx";
import SaveButton from "./SaveButton.jsx";
import { GridStack as GridStackCore } from "gridstack";
import AdminMessages from "./AdminMessages.jsx";
import MessageAdminForm from "./MessageAdminForm.jsx";
import VideoWidget from "./VideoWidget.jsx";
import ZonePanel from "./ZonePanel.jsx";
import Logout from "./Logout.jsx";

//TODO: config ze souboru uz me to stve
//TODO: Oznamit uložení uživateli
//TODO: Ošetření
//TODO: Omezit uzivateli at se mu to vejde do viewportu nebo nejak to pohlidat proste
const config = {Zone: Zone, ClockWidget: ClockWidget, TextWidget: TextWidget}; //je to vedle aby se pokaždné nevytvářel znova objekt
function GridBridge({ addWidgetRef }) {
    const { addWidget, grid } = useGridStack();
    useImperativeHandle(addWidgetRef, () => ({
        addWidget,
        grid
    }), [addWidget, grid]);
    return null;
}
export default function Admin() {
    const addWidgetRef = useRef(null);
    const [layout, setLayout] = useState(null);
    const [error, setError] = useState(null);
    const layoutRef = useRef(undefined);
    const [editingMessage, setEditingMessage] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [selectedZoneId, setSelectedZoneId] = useState(null);

    useEffect(() => {
        const fetchUrl = `/api/layouts/1`
        const fetchLayout = async () => {
            try {
                //TODO: duplicated code
                const response = await fetch(fetchUrl, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                });
                if (!response.ok) {
                    const error = new Error(`Unable to fetch ${response.status}`);
                    error.status = response.status;
                    throw error;
                }
                const data = await response.json();
                if (!data || !data.grid_json){
                    throw new Error(`Grid json neni validni`);
                }
                console.log("layout je fetchnuty");
                //když je už mame stejny layout jako ten co je fetchnuty tak nererenderujeme
                //Structured clone aby se nemohlo stat, že by se změnil original a stal se rerender
                layoutRef.current = structuredClone(data.grid_json);
                //Přidá handlery pro editaci, aby se neukladalo v DB bo je to tam zbytečne na playeru mit
                const layoutWithHandlers = {
                    ...data.grid_json,
                    children: data.grid_json.children.map(child => ({
                        ...child,
                        id: String(child.id),
                        props: {
                            ...child.props,
                            zoneId: String(child.id),
                            onSelect: (id) => setSelectedZoneId(id)
                        }
                    }))
                };
                setLayout(layoutWithHandlers);
            } catch (error) {
                console.log("Layout fetch Error: " + error.message);
                setError(error);
            }
        }
        fetchLayout();
    }, []);

    //mimo ten prvni useeffect bo v tu chvili je layout null
    const hasLayoutLoaded = Boolean(layout); //boolean aby to nebylo pri kazde zmene v layoutu
    useEffect(() => {
        if (!hasLayoutLoaded) return;
        //nemusime volat gridstack init, bo se použiva ta gridstack komponenta
        GridStackCore.setupDragIn(".new-widget", {
            appendTo: "body",
            helper: "clone"
        });
    }, [hasLayoutLoaded]);

    //aby se nevytvařel novy obejkt pořad při rerenderu a nemvytvařel se Grid odznova když by se změnilo ten options
    //ok nove zjisteni gridstack ma ochranu proti tomuhle takze celkem useless
    const gridOptions = useMemo(() => {
        if (!layout) return null;
        return {
            ...layout,
            removable: ".trash-zone",
            acceptWidgets: true
        };
    }, [layout]);

    const handleChange = useCallback((e, items) => {
        if (!items || !layoutRef.current) return;

        console.log("items changed", items);
        console.log(layoutRef.current);

        items.forEach(item => {
            const changedZone = layoutRef.current.children.find(child => String(child.id) === String(item.id));
            if (!changedZone) return;
            changedZone.w = item.w;
            changedZone.y = item.y;
            changedZone.x = item.x;
            changedZone.h = item.h;
        });
        console.log("ů layoutref",layoutRef.current);

    }, []);

    const handleRemoved = useCallback((e, items) => {
        const removedIds = items.map(item => String(item.id));
        layoutRef.current.children = layoutRef.current.children.filter(
            child => !removedIds.includes(String(child.id))
        );
        setSelectedZoneId(prev => prev && removedIds.includes(String(prev)) ? null : prev);
    }, []);

    const handleDropped = useCallback((e, previousWidget, newWidget) => {
        const componentName = newWidget.el?.getAttribute("data-component") || "Zone";

        // gridstack vytvari html element ktery my nechcem, my chceme nas zone
        if (newWidget.el && addWidgetRef.current?.grid) {
            addWidgetRef.current.grid.removeWidget(newWidget.el, true);
        }

        const newId = String(Date.now());
        const createdWidget = {
            id: newId,
            x: newWidget.x,
            y: newWidget.y,
            w: newWidget.w,
            h: newWidget.h,
            component: componentName,
            props: {
                items: []
            }
        };

        layoutRef.current.children.push(createdWidget);
        //addWidgetRef.current?.addWidget({ ...createdWidget });
        addWidgetRef.current?.addWidget({
            ...createdWidget,
            props: {
                items: [],
                zoneId: newId,
                onSelect: (id) => setSelectedZoneId(id)
            }
        });
    },[]);


    const handleItemsChange = (zoneId, items) => {
        const grid = addWidgetRef.current?.grid;
        const node = grid?.engine.nodes.find(n => String(n.id) === String(zoneId));
        if (!node) return;
        node.props = {...node.props, items};
        if (layoutRef.current?.children) {
            layoutRef.current.children = layoutRef.current.children.map((child) =>
                String(child.id) === String(zoneId)
                    ? { ...child, props: { ...child.props, items } }
                    : child
            );
        grid.update(node.el, { props: { ...node.props, items } });
        }}
    const handleSave = async () => {
        try {
            //konretní komponenta
            const payload = {
                column: layoutRef.current.column,
                cellHeight: layoutRef.current.cellHeight,
                children: layoutRef.current.children.map(({ id, x, y, w, h, component, props }) => ({
                    id, x, y, w, h,
                    component,
                    ...(props ? { props } : {})
                }))
            }
            const token = document.querySelector("meta[name='csrf-token']")?.content ?? "";
            const response = await fetch("/api/layouts/1",{
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    'Accept': 'application/json',
                    "X-CSRF-TOKEN": token
                },
                body: JSON.stringify({grid_json: payload})
            });
            if (response.status === 401 || response.status === 419) {
                window.location.reload();
                return;
            }
            if(response.ok){
                console.log("Layout is saved successfully (i think)");//TODO: replace with message or alert of some sorts
            }
            if (!response.ok) {
                console.log(response);
                throw new Error(`Unable to update ${response.status}`);
            }
        } catch (error) {
            console.log(error.message);
            setError(error);
        }
    }

    const handleFormSuccess = () => {
        setEditingMessage(null);
        setRefreshTrigger(prev => prev + 1);
        console.log("handlujem form sakses");
    }

    if (error) {
        return (<div>Error: {error.message}</div>)
    }
    if (layout === null) {
        return <div><strong>Louding</strong></div>;
    }
    console.log("layout loaded");
    //<button onClick={handleRemoveWidget}>Remove widget</button>
    return (
        <>
            <AdminMessages onEdit={(message) => setEditingMessage(message)} refreshTrigger={refreshTrigger} />
            <MessageAdminForm key={editingMessage ? editingMessage.id : "new"} editingMessage={editingMessage}
                              onSuccess={handleFormSuccess} onCancel={() => setEditingMessage(null)} />
            <SaveButton onSave={handleSave}/>
            <AddWidgetButton layoutRef={layoutRef} addWidgetRef={addWidgetRef}/>
            <div className="trash-zone">Drop here to remove widget!</div>
            <div className="new-widget grid-stack-item" gs-w="2" gs-h="2" data-component="Zone">
                <div className="grid-stack-item-content" style={{userSelect:"none"}}>Drag me into the dashboard!</div>
            </div>
            <GridStack options={gridOptions} components={config} onChange={handleChange} onRemoved={handleRemoved} onDropped={handleDropped} >
                <GridBridge addWidgetRef={addWidgetRef} />
            </GridStack>

            <ZonePanel selectedZoneId={selectedZoneId} layoutRef={layoutRef} onItemsChange={handleItemsChange} />
            <Logout />
        </>
    )
}
