import React, { useState } from 'react';

export function DraggableList({ items, onReorder, renderItem }) {
    const [draggedIdx, setDraggedIdx] = useState(null);

    const handleDragStart = (idx) => {
        setDraggedIdx(idx);
    };

    const handleDragOver = (e) => {
        e.preventDefault(); // Required to allow dropping
    };

    const handleDrop = (targetIdx) => {
        if (draggedIdx === null || draggedIdx === targetIdx) return;

        const updated = [...items];
        const [movedItem] = updated.splice(draggedIdx, 1);
        updated.splice(targetIdx, 0, movedItem);

        onReorder(updated);
        setDraggedIdx(null);
    };

    return (
        <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item, idx) => (
                <li
                    key={idx}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(idx)}
                    onDragEnd={() => setDraggedIdx(null)}
                    style={{
                        opacity: draggedIdx === idx ? 0.5 : 1,
                        cursor: 'grab',
                    }}
                >
                    {renderItem(item, idx)}
                </li>
            ))}
        </ul>
    );
}
