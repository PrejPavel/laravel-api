/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import useFetchInterval from "@/components/useFetchInterval.js";

// Poslední stránka přežije, i když Zone widget odmountuje a přepne na jinou položku
const savedPages = new Map();

// "20261222" -> "22. 12. 2026"
function formatDate(date) {
    const match = /^(\d{4})(\d{2})(\d{2})$/.exec(date ?? "");
    return match ? `${Number(match[3])}. ${Number(match[2])}. ${match[1]}` : null;
}

export default function BakalariWidget({ rowsPerPage = 12, classFilter = "", pageSeconds = 8 }) {
    const { data, loading, error } = useFetchInterval("/api/sources/bakalari", 1000 * 60 * 10);
    const [page, setPage] = useState(() => savedPages.get(classFilter) ?? 0);

    const rows = useMemo(() => data?.rows ?? [], [data]);
    const date = formatDate(data?.date);

    const filteredRows = useMemo(() => {
        const filter = classFilter.trim().toUpperCase();
        if (!filter) return rows;
        return rows.filter((r) => String(r.class ?? "").toUpperCase() === filter);
    }, [rows, classFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
    const safePage = page % totalPages;

    useEffect(() => {
        if (totalPages <= 1) return;

        const timer = setInterval(() => {
            setPage((prev) => (prev + 1) % totalPages);
        }, pageSeconds * 1000);

        return () => clearInterval(timer);
    }, [totalPages, pageSeconds]);

    useEffect(() => {
        savedPages.set(classFilter, safePage);
    }, [classFilter, safePage]);

    if (loading && !data) {
        return <div>Načítám suplování…</div>;
    }

    // Chybu ukážeme jen tehdy, když nemáme žádná (ani starší) data
    if (!data) {
        return (
            <div className="BakalariWidget BakalariWidget--error">
                <h2>Suplování – chyba</h2>
                <p>{error ?? "Data nejsou k dispozici."}</p>
            </div>
        );
    }

    const pageRows = filteredRows.slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage);

    return (
        <section className="BakalariWidget">
            <header>
                <h2>
                    Suplování{classFilter ? ` – ${classFilter}` : ""}
                    {date ? ` (${date})` : ""}
                </h2>
                {totalPages > 1 && (
                    <span>
                        Strana {safePage + 1} / {totalPages}
                    </span>
                )}
            </header>

            {pageRows.length === 0 ? (
                <p>Žádné změny v rozvrhu.</p>
            ) : (
                <table>
                    <thead>
                    <tr>
                        <th>Třída</th>
                        <th>Hod.</th>
                        <th>Předmět</th>
                        <th>Změna</th>
                        <th>Sk.</th>
                        <th>Učitel</th>
                        <th>Místnost</th>
                    </tr>
                    </thead>
                    <tbody>
                    {pageRows.map((row, i) => (
                        <tr
                            key={`${row.class}-${row.hour}-${row.cancelled ? "c" : "n"}-${i}`}
                            className={row.cancelled ? "row-cancelled" : "row-changed"}
                        >
                            <td>{row.class}</td>
                            <td>{row.hour}.</td>
                            <td>{row.subject ?? "—"}</td>
                            <td>{row.change ?? "—"}</td>
                            <td>{row.group ?? "—"}</td>
                            <td>{row.teacher ?? "—"}</td>
                            <td>{row.room ?? "—"}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}
