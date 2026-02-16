import React, { useRef, useLayoutEffect, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    selectMetadata,
    setTableSelectInput,
    setTableSelectDropdownOpen,
    setTableSelectHighlightIdx,
    setTableSelectDropdownWidth
} from "@/store/slices/metadataSlice";

export default function TableSelect({ tables, value, onChange, loading, keepDropdownOpen }) {
    const dispatch = useDispatch();
    const {
        tableSelectInput: input = '',
        tableSelectDropdownOpen: dropdownOpen = false,
        tableSelectHighlightIdx: highlightIdx = 0,
        tableSelectDropdownWidth: dropdownWidth = 0
    } = useSelector(selectMetadata) || {};

    const inputRef = useRef(null);
    const dropdownRef = useRef(null);
    const boxRef = useRef(null);

    // No need for isOptionClicking workaround

    useLayoutEffect(() => {
        if (boxRef.current) {
            dispatch(setTableSelectDropdownWidth(boxRef.current.offsetWidth));
        }
    }, [value, input]);

    // Normalize tables to objects with id and name
    const normalizedTables = tables.map(t =>
        typeof t === "string"
            ? { id: t, name: t }
            : t
    );

    // Filtered options
    const filtered = normalizedTables
        .filter(
            t =>
                !value.includes(t.id) &&
                (!input || t.name.toLowerCase().includes(input.toLowerCase()))
        );

    // Keyboard navigation
    const handleKeyDown = e => {
        if (!dropdownOpen) return;
        if (e.key === "ArrowDown") {
            dispatch(setTableSelectHighlightIdx(Math.min(filtered.length - 1, highlightIdx + 1)));
        } else if (e.key === "ArrowUp") {
            dispatch(setTableSelectHighlightIdx(Math.max(0, highlightIdx - 1)));
        } else if (e.key === "Enter" && filtered[highlightIdx]) {
            handleAdd(filtered[highlightIdx].id);
        }
    };

    // Never close dropdown on selection - only close on outside click
    const handleAdd = id => {
        if (!value.includes(id)) {
            onChange([...value, id]);
            dispatch(setTableSelectInput(""));
            // Don't close dropdown - let user select multiple tables
        }
    }; const handleRemove = id => {
        onChange(value.filter(v => v !== id));
    };

    // Close dropdown on outside click only
    useEffect(() => {
        if (!dropdownOpen) return;
        function handleClick(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                boxRef.current && !boxRef.current.contains(e.target)) {
                dispatch(setTableSelectDropdownOpen(false));
            }
        }
        // Use a small delay to ensure the click event has completed
        const timeoutId = setTimeout(() => {
            document.addEventListener('click', handleClick);
        }, 0);

        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener('click', handleClick);
        };
    }, [dropdownOpen]); return (
        <div style={{ minWidth: 320, maxWidth: 380, position: "relative" }}>
            <label className="block text-black-700 font-semibold mb-1">Select Tables</label>
            <div
                ref={boxRef}
                className="custom-scrollbar"
                style={{
                    border: "1px solid #d1d5db",
                    borderRadius: 4,
                    minHeight: 40,
                    background: "#fff",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    position: "relative",
                    maxWidth: 580,
                    width: "100%",
                    overflowY: "auto",
                    cursor: loading ? "not-allowed" : "text",
                    maxHeight: 48, // Match Select Dataset height (ReactSelect default ~48px)
                }}
                onClick={() => {
                    if (!loading) {
                        dispatch(setTableSelectDropdownOpen(true));
                        if (inputRef.current) inputRef.current.focus();
                    }
                }}
            >
                {/* Chips */}
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {value.map(id => {
                        const t = normalizedTables.find(t => t.id === id);
                        return (
                            <span
                                key={id}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    background: "#e0e7ff",
                                    borderRadius: 8,
                                    padding: "4px 8px",
                                    marginBottom: 2,
                                    fontSize: 13,
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    maxWidth: "100%",
                                    color: "#1e3a8a",
                                    fontWeight: 700,
                                    transition: "background 0.15s"
                                }}
                            >
                                <span style={{
                                    flex: 1,
                                    minWidth: 0,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap"
                                }}>{t ? t.name : id}</span>
                                <span
                                    style={{
                                        marginLeft: 8,
                                        cursor: "pointer",
                                        color: "#e53e3e",
                                        fontWeight: 700,
                                        fontSize: 16
                                    }}
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleRemove(id);
                                    }}
                                >
                                    ×
                                </span>
                            </span>
                        );
                    })}
                </div>
                {/* Input */}
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => {
                        dispatch(setTableSelectInput(e.target.value));
                        dispatch(setTableSelectDropdownOpen(true));
                        dispatch(setTableSelectHighlightIdx(0));
                    }}
                    placeholder={value.length ? "" : "Type or select table..."}
                    style={{
                        border: "none",
                        outline: "none",
                        fontSize: 15,
                        padding: "6px 4px",
                        background: "transparent",
                        width: "100%",
                        marginTop: 4,
                        height: 32,
                    }}
                    disabled={loading}
                    onFocus={() => !loading && dispatch(setTableSelectDropdownOpen(true))}
                    onKeyDown={handleKeyDown}
                />
            </div>
            {/* Dropdown */}
            {dropdownOpen && !loading && filtered.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="custom-scrollbar"
                    style={{
                        position: "absolute",
                        left: 0,
                        top: "100%",
                        width: dropdownWidth || "100%",
                        background: "#fff",
                        border: "1px solid #d1d5db",
                        borderRadius: 8,
                        boxShadow: "0 2px 12px rgba(0,0,0,0.10)",
                        zIndex: 20,
                        maxHeight: 220,
                        overflowY: "auto",
                        animation: "fadeIn 0.18s"
                    }}
                >
                    {filtered.map((t, i) => (
                        <div
                            key={t.id}
                            style={{
                                padding: "8px 12px",
                                cursor: "pointer",
                                fontSize: 13,
                                background: highlightIdx === i ? "#dbeafe" : "#fff",
                                color: highlightIdx === i ? "#1e3a8a" : "#222",
                                fontWeight: highlightIdx === i ? 700 : 400,
                                whiteSpace: "normal",
                                wordBreak: "break-all",
                                overflow: "visible",
                                width: "100%",
                                borderRadius: 4,
                                marginBottom: 2,
                                transition: "background 0.15s"
                            }}
                            onMouseDown={e => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleAdd(t.id);
                            }}
                            onMouseEnter={() => dispatch(setTableSelectHighlightIdx(i))}
                        >
                            {t.name}
                        </div>
                    ))}
                </div>
            )}
            {/* Custom thin scrollbar for theme */}
            <style>{`
                .custom-scrollbar {
                    scrollbar-width: thin;
                    scrollbar-color: #1e3a8a #f1f5f9;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #1e3a8a;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                }
            `}</style>
        </div>
    );
}