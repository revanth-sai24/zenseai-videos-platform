"use client";
import { useEffect, useRef } from "react";
import cytoscape from "cytoscape";

export function VisualizeRelationships({ multiTableData }) {
    const cyRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!multiTableData?.metadata?.tables || !containerRef.current) return;

        const elements = {
            nodes: Object.keys(multiTableData.metadata.tables).map((tableName) => ({
                data: { id: tableName, label: tableName },
            })),
            edges: (multiTableData.metadata.relationships || []).map((rel, index) => ({
                data: {
                    id: `edge${index}`,
                    source: rel.parent_table,
                    target: rel.child_table,
                    label: `${rel.parent_column} → ${rel.child_column}`,
                },
            })),
        };

        cyRef.current = cytoscape({
            container: containerRef.current,
            elements,
            style: [
                {
                    selector: "node",
                    style: {
                        "background-color": "#4f46e5",
                        label: "data(label)",
                        "text-valign": "center",
                        "text-halign": "center",
                        "text-wrap": "wrap",
                        "text-max-width": "200px",
                        color: "#ffffff",
                        "font-size": "14px",
                        width: "220px",
                        height: "50px",
                        shape: "rectangle",
                        "padding": "5px",
                    },
                },
                {
                    selector: "edge",
                    style: {
                        width: 2,
                        "line-color": "#94a3b8",
                        "target-arrow-color": "#94a3b8",
                        "target-arrow-shape": "triangle",
                        "curve-style": "bezier",
                        label: "data(label)",
                        "font-size": "10px",
                    },
                },
            ],
            layout: {
                name: "circle",
                padding: 50,
            },
        });

        return () => {
            if (cyRef.current) {
                cyRef.current.destroy();
            }
        };
    }, [multiTableData]);

    return (
        <div
            ref={containerRef}
            className="w-full h-[500px] border rounded-lg bg-background"
        />
    );
}