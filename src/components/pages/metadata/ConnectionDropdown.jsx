//ConnectionDropdown.jsx
import React from 'react';

export default function ConnectionDropdown({ connections, value, onChange, loading, visible = true }) {
    return (
        <div style={{ minWidth: 300 }}>
            {
                visible && (
                    <label htmlFor="connection" className="text-slate-800 font-semibold mb-2 block">
                        Choose Connection *
                    </label>
                )
            }
            <select
                value={value}
                onChange={onChange}
                disabled={loading}
                style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 6,
                    border: '1px solid #d1d5db',
                    background: '#fafbfc',
                    maxHeight: 300,
                    overflowY: 'auto'
                }}
            >
                <option value="">Select connection...</option>
                {connections.map(conn => (
                    <option key={conn.id} value={conn.id}>
                        {conn.name}
                    </option>
                ))}
            </select>
        </div>
    );
}