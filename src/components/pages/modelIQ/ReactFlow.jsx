import React, { useState, useEffect, useCallback, useRef } from "react";
import ReactFlow, {
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    Handle,
    Position,
    MarkerType,
    getBezierPath,
    useReactFlow,
    getRectOfNodes,
    getTransformForBounds,
    ReactFlowProvider,
    getNodesBounds,
    getViewportForBounds,
} from "reactflow";
import "reactflow/dist/style.css";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import dagre from "dagre";
import { HiDownload } from "react-icons/hi";
import { FaFileAlt, FaDatabase } from "react-icons/fa";
import { toPng, toJpeg } from 'html-to-image';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { useDownloadModelDocumentation } from '@/components/pages/modelIQ/ModelQueries';
import {
    setModelDocLoading,
    setViewScriptLoading,
    selectModelDocLoading,
    selectViewScriptLoading,
    selectRelationshipParams
} from '@/store/slices/modelSlice';

// Custom Edge Component with professional styling
const CustomEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style = {}, data, markerEnd }) => {
    const [edgePath] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    const edgeStyle = {
        stroke: '#1e3a8a', // Always blue
        strokeWidth: 2, // Thinner line
        strokeDasharray: data?.relationship_type === 'ONE_TO_MANY' ? '5,5' : 'none',
        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
        ...style,
    };

    return (
        <>
            <defs>
                <linearGradient id={`gradient-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity="1" />
                </linearGradient>
            </defs>
            <path
                id={id}
                style={{
                    ...edgeStyle,
                    stroke: `url(#gradient-${id})`,
                }}
                className="react-flow__edge-path"
                d={edgePath}
                markerEnd={markerEnd}
            />
        </>
    );
};

// Custom node renderer: shows table name and only the columns involved in relationships
const CustomNode = ({ id, data, selected }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            style={{
                background: '#f8fafc',
                minWidth: 280, // Increased to match nodeWidth
                border: selected ? '2px solid #1e3a8a' : '1px solid #cbd5e1',
                overflow: 'hidden',
                padding: 0,
                position: 'relative',
                borderRadius: 8,
                boxShadow: selected
                    ? '0 8px 25px rgba(59, 130, 246, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.1)'
                    : '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: selected ? 'scale(1.02)' : 'scale(1)',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Multiple Target Handles for better edge distribution */}
            <Handle
                type="target"
                position={Position.Left}
                style={{
                    top: '30%',
                    left: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="left-top"
            />
            <Handle
                type="target"
                position={Position.Left}
                style={{
                    top: '50%',
                    left: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="left"
            />
            <Handle
                type="target"
                position={Position.Left}
                style={{
                    top: '70%',
                    left: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="left-bottom"
            />

            {/* Multiple Source Handles for better edge distribution */}
            <Handle
                type="source"
                position={Position.Right}
                style={{
                    top: '30%',
                    right: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="right-top"
            />
            <Handle
                type="source"
                position={Position.Right}
                style={{
                    top: '50%',
                    right: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="right"
            />
            <Handle
                type="source"
                position={Position.Right}
                style={{
                    top: '70%',
                    right: -8,
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="right-bottom"
            />

            {/* Top and Bottom Handles for more flexibility */}
            <Handle
                type="target"
                position={Position.Top}
                style={{
                    top: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="top"
            />
            <Handle
                type="source"
                position={Position.Bottom}
                style={{
                    bottom: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                    border: '2px solid #fff',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    zIndex: 20,
                    opacity: isHovered ? 1 : 0.6,
                }}
                id="bottom"
            />

            <div
                style={{
                    background: selected
                        ? 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)'
                        : 'linear-gradient(135deg, rgb(32, 70, 139) 0%, rgb(29, 78, 216) 100%)',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: 19,
                    textAlign: 'left',
                    padding: '15px 18px',
                    borderBottom: selected ? '2px solid #1d4ed8' : '1.5px solid #1e40af',
                    letterSpacing: 0.2,
                    fontFamily: 'Inter, sans-serif',
                    textTransform: 'lowercase',
                    position: 'relative',
                    overflow: 'hidden',
                    minHeight: nodeHeaderHeight,
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                {/* Subtle shine effect */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
                    animation: selected ? 'shine 2s infinite' : 'none',
                }} />
                {data.label}
            </div>
            <div style={{ background: '#fff' }}>
                {Array.isArray(data.columns) && data.columns.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {data.columns.map((col, idx) => (
                            <div
                                key={col.column_name}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-start',
                                    padding: '8px 12px', // Reduced padding from 12px 18px
                                    borderBottom:
                                        idx !== data.columns.length - 1
                                            ? '1px solid #f3f4f6'
                                            : 'none',
                                    fontFamily: 'monospace',
                                    fontSize: 13, // Reduced from 15px
                                    fontWeight: 500,
                                    color: '#222',
                                    background: '#fff',
                                    transition: 'background 0.15s',
                                    minHeight: nodeColumnHeight,
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.background = '#f8fafc';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.background = '#fff';
                                }}
                            >
                                <span style={{ fontWeight: 500 }}>
                                    {col.column_name}
                                    {col.data_type && (
                                        <span style={{
                                            color: '#6b7280',
                                            fontWeight: 400,
                                            marginLeft: 8
                                        }}>
                                            : {col.data_type}
                                        </span>
                                    )}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{
                        color: '#94a3b8',
                        textAlign: 'center',
                        padding: '12px',
                        minHeight: nodeColumnHeight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        No columns found
                    </div>
                )}
            </div>
        </div>
    );
};

const nodeTypes = { customNode: CustomNode };
const edgeTypes = { customEdge: CustomEdge };

// Layout configuration
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 280; // Increased width to accommodate "columnname : datatype" format
const nodeHeaderHeight = 50; // Height of the table name header
const nodeColumnHeight = 30; // Height per column row (reduced from 50 to 30)

// Function to calculate dynamic node height based on content
const calculateNodeHeight = (columns) => {
    const columnsCount = Array.isArray(columns) && columns.length > 0 ? columns.length : 1; // At least 1 for "No columns" text
    const calculatedHeight = nodeHeaderHeight + (columnsCount * nodeColumnHeight) + 16; // 16px for padding
    console.log(`[ReactFlow] Node height calculation: ${columnsCount} columns = ${calculatedHeight}px`);
    return calculatedHeight;
};

// Function to apply dagre layout to nodes and edges
const getLayoutedElements = (nodes, edges, direction = 'TB') => {
    console.log('[ReactFlow] getLayoutedElements called with:', {
        nodeCount: nodes.length,
        edgeCount: edges.length,
        direction
    });

    // Validate input
    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
        console.error('[ReactFlow] Invalid input to getLayoutedElements');
        return { nodes: [], edges: [] };
    }

    if (nodes.length === 0) {
        console.log('[ReactFlow] No nodes to layout');
        return { nodes: [], edges: [] };
    }

    const isHorizontal = direction === 'LR';

    // Clear the graph before setting new configuration
    dagreGraph.setGraph({
        rankdir: direction,
        nodesep: isHorizontal ? 300 : 250, // Further increased spacing between nodes
        ranksep: isHorizontal ? 400 : 300, // Further increased spacing between ranks
        marginx: 120, // Further increased margin
        marginy: 120, // Further increased margin
        edgesep: 30, // Increased edge separation
        ranker: 'tight-tree', // Use tight-tree ranker for better edge routing
        acyclicer: 'greedy' // Better cycle handling
    });

    // Remove all existing nodes and edges with error handling
    dagreGraph.nodes().forEach(nodeId => {
        try {
            dagreGraph.removeNode(nodeId);
        } catch (e) {
            console.warn('[ReactFlow] Could not remove node:', nodeId, e);
        }
    });

    // Add nodes to dagre graph with validation
    nodes.forEach((node) => {
        if (!node || !node.id) {
            console.warn('[ReactFlow] Skipping invalid node:', node);
            return;
        }

        try {
            const nodeHeight = calculateNodeHeight(node.data?.columns);
            dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
        } catch (e) {
            console.error('[ReactFlow] Error adding node to dagre:', node.id, e);
        }
    });

    // Add edges to dagre graph with validation
    edges.forEach((edge) => {
        if (!edge || !edge.source || !edge.target) {
            console.warn('[ReactFlow] Skipping invalid edge:', edge);
            return;
        }

        // Ensure both source and target nodes exist in the graph
        if (!dagreGraph.hasNode(edge.source) || !dagreGraph.hasNode(edge.target)) {
            console.warn('[ReactFlow] Edge references missing nodes:', edge.source, '->', edge.target);
            return;
        }

        try {
            dagreGraph.setEdge(edge.source, edge.target);
        } catch (e) {
            console.error('[ReactFlow] Error adding edge to dagre:', edge.source, edge.target, e);
        }
    });

    try {
        dagre.layout(dagreGraph);
        console.log('[ReactFlow] Dagre layout completed successfully');
    } catch (e) {
        console.error('[ReactFlow] Error running dagre layout:', e);
        return { nodes, edges }; // Return original nodes and edges if layout fails
    }

    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        const nodeHeight = calculateNodeHeight(node.data.columns);

        // Handle case where dagre couldn't position the node
        if (!nodeWithPosition) {
            console.warn(`Could not layout node: ${node.id}`);
            return {
                ...node,
                position: { x: Math.random() * 400, y: Math.random() * 300 }
            };
        }

        const updatedNode = {
            ...node,
            targetPosition: isHorizontal ? Position.Left : Position.Top,
            sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
            position: {
                x: nodeWithPosition.x - nodeWidth / 2,
                y: nodeWithPosition.y - nodeHeight / 2,
            }
        };

        return updatedNode;
    });

    return { nodes: layoutedNodes, edges };
};

// Build nodes and edges from backend relationships and tablesMap

// Helper functions for distributing edges across different handles
function getSourceHandle(index, totalEdges) {
    const handles = ['right', 'right-top', 'right-bottom', 'bottom'];
    return handles[index % handles.length];
}

function getTargetHandle(index, totalEdges) {
    const handles = ['left', 'left-top', 'left-bottom', 'top'];
    return handles[index % handles.length];
}

// Enhanced edge distribution based on table positions and relationship count
function getOptimalHandles(sourceTable, targetTable, index, allRelationships) {
    // Count relationships per table to distribute handles better
    const sourceRelationships = allRelationships.filter(r =>
        r.source_table_name === sourceTable || r.target_table_name === sourceTable
    ).length;

    const targetRelationships = allRelationships.filter(r =>
        r.source_table_name === targetTable || r.target_table_name === targetTable
    ).length;

    // Use different strategies based on relationship density
    let sourceHandle, targetHandle;

    if (sourceRelationships > 3) {
        // High relationship density - use all available handles
        const sourceHandles = ['right', 'right-top', 'right-bottom', 'bottom'];
        sourceHandle = sourceHandles[index % sourceHandles.length];
    } else {
        // Low relationship density - prefer main handles
        const sourceHandles = ['right', 'right-top', 'right-bottom'];
        sourceHandle = sourceHandles[index % sourceHandles.length];
    }

    if (targetRelationships > 3) {
        // High relationship density - use all available handles
        const targetHandles = ['left', 'left-top', 'left-bottom', 'top'];
        targetHandle = targetHandles[index % targetHandles.length];
    } else {
        // Low relationship density - prefer main handles
        const targetHandles = ['left', 'left-top', 'left-bottom'];
        targetHandle = targetHandles[index % targetHandles.length];
    }

    return { sourceHandle, targetHandle };
}

function buildNodesAndEdges(tables, relationships) {
    console.log('[ReactFlow] buildNodesAndEdges called with:', { tables, relationships });

    // Validate input data
    if (!tables || typeof tables !== 'object') {
        console.warn('[ReactFlow] Invalid tables data:', tables);
        return { nodes: [], edges: [] };
    }

    if (!relationships || !Array.isArray(relationships)) {
        console.warn('[ReactFlow] Invalid relationships data:', relationships);
        return { nodes: [], edges: [] };
    }

    // Nodes: one per table, columns are only those involved in relationships
    const tableNames = Object.keys(tables);

    if (tableNames.length === 0) {
        console.warn('[ReactFlow] No tables found in data');
        return { nodes: [], edges: [] };
    }

    console.log('[ReactFlow] Processing tables:', tableNames);

    console.log('[ReactFlow] Processing tables:', tableNames);

    // Initial nodes without layout - with proper data validation
    const initialNodes = tableNames.map((table, idx) => {
        // Ensure table data is properly structured
        const tableData = tables[table];
        let columns = [];

        if (Array.isArray(tableData)) {
            columns = tableData;
        } else if (tableData && typeof tableData === 'object' && Array.isArray(tableData.columns)) {
            columns = tableData.columns;
        } else if (tableData && typeof tableData === 'object') {
            // Convert object to array format if needed
            columns = Object.keys(tableData).map(key => ({
                column_name: key,
                data_type: tableData[key]
            }));
        }

        console.log(`[ReactFlow] Table ${table} has ${columns.length} columns:`, columns);

        return {
            id: table,
            type: "customNode",
            position: { x: 0, y: 0 }, // Will be set by layout algorithm
            data: {
                label: table,
                columns: columns,
            },
            style: {
                minWidth: nodeWidth,
                background: "#181f2a",
                color: "#fff",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
            },
        };
    });

    // Enhanced edges with professional styling and markers - with validation
    const edges = (relationships || []).filter(rel => {
        // Validate each relationship has required fields
        const isValid = rel &&
            rel.source_table_name &&
            rel.target_table_name &&
            rel.source_column_name &&
            rel.target_column_name &&
            tableNames.includes(rel.source_table_name) &&
            tableNames.includes(rel.target_table_name);

        if (!isValid) {
            console.warn('[ReactFlow] Invalid relationship filtered out:', rel);
            console.warn('[ReactFlow] Available tables:', tableNames);
            console.warn('[ReactFlow] Relationship source:', rel?.source_table_name);
            console.warn('[ReactFlow] Relationship target:', rel?.target_table_name);
        }

        return isValid;
    }).map((rel, idx) => {
        const edgeColor = '#1e3a8a'; // Consistent blue color
        // Make edge ID unique by including relationship_id or index to avoid duplicate key errors
        const edgeId = rel.relationship_id
            ? `e${rel.relationship_id}`
            : `e${rel.source_table_name}-${rel.target_table_name}-${rel.source_column_name}-${rel.target_column_name}-${idx}`;

        console.log(`[ReactFlow] Creating edge: ${rel.source_table_name} -> ${rel.target_table_name} (${rel.source_column_name} -> ${rel.target_column_name})`);

        // Ensure source and target exist in nodes
        const sourceExists = tableNames.includes(rel.source_table_name);
        const targetExists = tableNames.includes(rel.target_table_name);

        if (!sourceExists || !targetExists) {
            console.error(`[ReactFlow] Edge references missing nodes - Source: ${sourceExists}, Target: ${targetExists}`);
            return null; // Skip this edge
        }

        const handles = getOptimalHandles(rel.source_table_name, rel.target_table_name, idx, relationships);

        return {
            id: edgeId,
            source: rel.source_table_name,
            target: rel.target_table_name,
            sourceHandle: handles.sourceHandle, // Use optimal handle selection
            targetHandle: handles.targetHandle, // Use optimal handle selection
            label: `${rel.source_column_name} → ${rel.target_column_name}`, // Simplified label
            type: 'step', // Use step edge type for cleaner routing
            animated: false, // Disable animation to reduce visual noise
            style: {
                stroke: edgeColor,
                strokeWidth: 2,
                strokeDasharray: rel.relationship_type === 'ONE_TO_MANY' ? '8,4' : 'none',
                filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.1))',
            },
            labelStyle: {
                fill: edgeColor,
                fontWeight: 500,
                fontSize: 9, // Even smaller font size
                background: '#fff',
                padding: '1px 3px', // Minimal padding
                borderRadius: '3px',
                border: `1px solid ${edgeColor}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            },
            labelBgStyle: {
                fill: '#fff',
                fillOpacity: 0.95,
                stroke: edgeColor,
                strokeWidth: 1,
                rx: 3,
                ry: 3,
            },
            labelBgPadding: [1, 3], // Minimal padding
            labelShowBg: true,
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 10, // Even smaller arrow
                height: 10, // Even smaller arrow
                color: edgeColor,
            },
            data: rel,
        };
    }).filter(edge => edge !== null); // Remove null edges

    // If no relationships exist, use a simple grid layout for isolated tables
    if (edges.length === 0 && initialNodes.length > 0) {
        const cols = Math.ceil(Math.sqrt(initialNodes.length));
        const spacingX = nodeWidth + 100;

        const nodesWithSimpleLayout = initialNodes.map((node, idx) => {
            const nodeHeight = calculateNodeHeight(node.data.columns);
            const row = Math.floor(idx / cols);
            const col = idx % cols;

            // Calculate Y position based on the heights of previous rows
            let yPosition = 50;
            for (let r = 0; r < row; r++) {
                // Find the maximum height in this row
                let maxHeightInRow = 0;
                for (let c = 0; c < cols && (r * cols + c) < initialNodes.length; c++) {
                    const nodeInRow = initialNodes[r * cols + c];
                    const heightInRow = calculateNodeHeight(nodeInRow.data.columns);
                    maxHeightInRow = Math.max(maxHeightInRow, heightInRow);
                }
                yPosition += maxHeightInRow + 50; // 50px spacing between rows
            }

            return {
                ...node,
                position: {
                    x: col * spacingX + 50,
                    y: yPosition
                }
            };
        });

        return { nodes: nodesWithSimpleLayout, edges };
    }

    // Apply layout algorithm to position nodes properly based on relationships
    try {
        console.log('[ReactFlow] Applying layout to nodes and edges:', {
            nodeCount: initialNodes.length,
            edgeCount: edges.length
        });

        const layoutedElements = getLayoutedElements(initialNodes, edges);

        if (!layoutedElements || !layoutedElements.nodes || !layoutedElements.edges) {
            console.error('[ReactFlow] Layout function returned invalid result');
            return { nodes: initialNodes, edges };
        }

        console.log('[ReactFlow] Layout applied successfully:', {
            nodeCount: layoutedElements.nodes.length,
            edgeCount: layoutedElements.edges.length
        });

        return layoutedElements;
    } catch (error) {
        console.error('[ReactFlow] Error in layout algorithm:', error);
        return { nodes: initialNodes, edges };
    }
}

/**
 * ReactFlow Model Visualization Component
 * 
 * IMPROVEMENTS MADE:
 * 1. Integrated dagre layout algorithm for intelligent node positioning
 * 2. Added layout controls (Vertical/Horizontal/Reset) for user flexibility
 * 3. Relationship-aware positioning - related tables are grouped together
 * 4. Fallback grid layout for isolated tables without relationships
 * 5. Enhanced spacing and positioning logic
 * 6. Added download functionality to export diagrams as images
 * 
 * This fixes the scattered table visualization issue by using proper graph layout algorithms
 * instead of simple linear positioning based on array index.
 */
function Model({ tables = {}, relationships = [], onClose }) {
    // Add loading state to prevent race conditions
    const [isLoading, setIsLoading] = useState(true);
    const [hasValidData, setHasValidData] = useState(false);

    // Debug: log props
    useEffect(() => {
        console.log('[ReactFlow.jsx] props.tables:', tables);
        console.log('[ReactFlow.jsx] props.relationships:', relationships);

        // Validate incoming data
        const tablesValid = tables && Object.keys(tables).length > 0;
        const relationshipsValid = Array.isArray(relationships);

        setHasValidData(tablesValid);
        setIsLoading(false);

        console.log('[ReactFlow.jsx] Data validation:', { tablesValid, relationshipsValid, hasValidData: tablesValid });
    }, [tables, relationships]);

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edgesState, setEdges, onEdgesChange] = useEdgesState([]);
    const reactFlowWrapper = useRef(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [theme, setTheme] = useState('dark');
    const [layoutDirection, setLayoutDirection] = useState('TB'); // TB = Top-Bottom, LR = Left-Right
    const [isDownloading, setIsDownloading] = useState(false);
    const { getNodes, getViewport } = useReactFlow();

    // Enhanced download functionality that captures the FULL diagram
    const downloadFullDiagram = useCallback(async (format = 'png') => {
        try {
            setIsDownloading(true);

            const allNodes = getNodes();

            if (!allNodes || allNodes.length === 0) {
                toast.error('No diagram to download', {
                    style: {
                        background: '#ef4444',
                        color: 'white',
                    },
                });
                setIsDownloading(false);
                return;
            }

            // Get bounds of all nodes to calculate full diagram size
            const nodesBounds = getNodesBounds(allNodes);

            // Add generous padding around the diagram
            const padding = 150;
            const width = Math.max(1920, nodesBounds.width + padding * 2);
            const height = Math.max(1080, nodesBounds.height + padding * 2);

            console.log('[Download] Calculated diagram dimensions:', { width, height, nodesBounds });

            // Calculate viewport to fit all nodes
            const viewport = getViewportForBounds(
                nodesBounds,
                width,
                height,
                0.5,  // minZoom
                2,    // maxZoom
                padding / width  // padding as percentage
            );

            console.log('[Download] Calculated viewport:', viewport);

            // Get the viewport element (the element that contains all nodes and edges)
            const viewportElement = document.querySelector('.react-flow__viewport');

            if (!viewportElement) {
                throw new Error('React Flow viewport not found');
            }

            // Store original transform to restore later
            const originalTransform = viewportElement.style.transform;

            // Temporarily apply transform to show all content in the viewport
            viewportElement.style.transform =
                `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`;

            console.log('[Download] Applied viewport transform, waiting for render...');

            // Wait for transform to apply and render
            await new Promise(resolve => setTimeout(resolve, 300));

            console.log('[Download] Capturing image...');

            // Capture the full diagram as image
            const dataUrl = format === 'png'
                ? await toPng(viewportElement, {
                    backgroundColor: theme === 'dark' ? '#181f2a' : '#ffffff',
                    width: width,
                    height: height,
                    pixelRatio: 2, // Higher quality (2x resolution)
                    cacheBust: true,
                    style: {
                        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
                    }
                })
                : await toJpeg(viewportElement, {
                    backgroundColor: theme === 'dark' ? '#181f2a' : '#ffffff',
                    quality: 0.95,
                    width: width,
                    height: height,
                    pixelRatio: 2,
                    cacheBust: true,
                    style: {
                        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
                    }
                });

            console.log('[Download] Image captured successfully');

            // Restore original transform
            viewportElement.style.transform = originalTransform;

            // Download the image
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().slice(0, 10);
            link.download = `relationship-diagram-full-${timestamp}.${format}`;
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            console.log('[Download] Download triggered successfully');

            toast.success('Full diagram downloaded successfully!', {
                style: {
                    background: '#10b981',
                    color: 'white',
                },
                icon: '📥',
            });

        } catch (error) {
            console.error('[Download] Error downloading full diagram:', error);
            toast.error(`Failed to download diagram: ${error.message}`, {
                style: {
                    background: '#ef4444',
                    color: 'white',
                },
            });
        } finally {
            setIsDownloading(false);
        }
    }, [getNodes, theme]);

    // Redux state and hooks
    const dispatch = useDispatch();
    const modelDocLoading = useSelector(selectModelDocLoading);
    const viewScriptLoading = useSelector(selectViewScriptLoading);
    const relationshipParams = useSelector(selectRelationshipParams);

    // Download Model Documentation mutation
    const downloadModelDocMutation = useDownloadModelDocumentation({
        onSuccess: () => {
            toast.success('Model Documentation downloaded successfully!', {
                style: {
                    background: '#10b981',
                    color: 'white',
                },
                icon: '📄',
            });
            dispatch(setModelDocLoading(false));
        },
        onError: (error) => {
            toast.error(`Failed to download Model Documentation: ${error.message}`, {
                style: {
                    background: '#ef4444',
                    color: 'white',
                },
            });
            dispatch(setModelDocLoading(false));
        },
    });

    // Download View Script mutation
    const downloadViewScriptMutation = useDownloadModelDocumentation({
        onSuccess: () => {
            toast.success('View Script downloaded successfully!', {
                style: {
                    background: '#10b981',
                    color: 'white',
                },
                icon: '🗂️',
            });
            dispatch(setViewScriptLoading(false));
        },
        onError: (error) => {
            toast.error(`Failed to download View Script: ${error.message}`, {
                style: {
                    background: '#ef4444',
                    color: 'white',
                },
            });
            dispatch(setViewScriptLoading(false));
        },
    });

    // Handler for Model Documentation download
    const handleDownloadModelDocumentation = useCallback(() => {
        if (!relationshipParams || !tables || Object.keys(tables).length === 0) {
            toast.error('No data available to generate documentation', {
                style: {
                    background: '#ef4444',
                    color: 'white',
                },
            });
            return;
        }

        dispatch(setModelDocLoading(true));

        // Prepare payload
        const payload = {
            domain_name: relationshipParams.domain_name || 'Unknown Domain',
            doc_type: 'model_documentation',
            tables: tables,
            relationships: relationships || [],
            connection_id: relationshipParams.connection_id,
            user_id: relationshipParams.user_id,
            db_type: relationshipParams.db_type || 'postgresql',
        };

        downloadModelDocMutation.mutate(payload);
    }, [relationshipParams, tables, relationships, dispatch, downloadModelDocMutation]);

    // Handler for View Script download
    const handleDownloadViewScript = useCallback(() => {
        if (!relationshipParams || !tables || Object.keys(tables).length === 0) {
            toast.error('No data available to generate view script', {
                style: {
                    background: '#ef4444',
                    color: 'white',
                },
            });
            return;
        }

        dispatch(setViewScriptLoading(true));

        // Prepare payload
        const payload = {
            domain_name: relationshipParams.domain_name || 'Unknown Domain',
            doc_type: 'view_script',
            tables: tables,
            relationships: relationships || [],
            connection_id: relationshipParams.connection_id,
            user_id: relationshipParams.user_id,
            db_type: relationshipParams.db_type || 'postgresql',
        };

        downloadViewScriptMutation.mutate(payload);
    }, [relationshipParams, tables, relationships, dispatch, downloadViewScriptMutation]);

    useEffect(() => {
        // Don't process data while loading or if data is invalid
        if (isLoading || !hasValidData) {
            console.log('[ReactFlow.jsx] Skipping render - loading:', isLoading, 'hasValidData:', hasValidData);
            return;
        }

        console.log('[ReactFlow.jsx] useEffect triggered with:', {
            tables: tables ? Object.keys(tables) : null,
            relationships: relationships ? relationships.length : null
        });

        // Add debouncing to prevent rapid re-renders during data loading
        const timeoutId = setTimeout(() => {
            // Validate data before processing
            if (!tables || Object.keys(tables).length === 0) {
                console.log('[ReactFlow.jsx] No tables data available, skipping render');
                setNodes([]);
                setEdges([]);
                return;
            }

            if (!Array.isArray(relationships)) {
                console.log('[ReactFlow.jsx] Invalid relationships data, using empty array');
                relationships = [];
            }

            try {
                console.log('[ReactFlow.jsx] About to call buildNodesAndEdges with validated data');
                const result = buildNodesAndEdges(tables, relationships);

                if (!result || !result.nodes || !result.edges) {
                    console.error('[ReactFlow.jsx] buildNodesAndEdges returned invalid result:', result);
                    setNodes([]);
                    setEdges([]);
                    return;
                }

                const { nodes, edges } = result;
                console.log('[ReactFlow.jsx] buildNodesAndEdges result:', {
                    nodeCount: nodes.length,
                    edgeCount: edges.length,
                    nodes: nodes.map(n => n.id),
                    edges: edges.map(e => `${e.source}->${e.target}`)
                });

                // Validate nodes and edges before setting
                const validNodes = Array.isArray(nodes) ? nodes.filter(n => n && n.id) : [];
                const validEdges = Array.isArray(edges) ? edges.filter(e => e && e.id && e.source && e.target) : [];

                console.log('[ReactFlow.jsx] Filtered results:', {
                    validNodeCount: validNodes.length,
                    validEdgeCount: validEdges.length
                });

                if (validNodes.length > 0) {
                    console.log('[ReactFlow.jsx] Setting nodes and edges');
                    setNodes(validNodes);
                    setEdges(validEdges);
                } else {
                    console.warn('[ReactFlow.jsx] No valid nodes generated');
                    setNodes([]);
                    setEdges([]);
                }
            } catch (error) {
                console.error('[ReactFlow.jsx] Error in buildNodesAndEdges:', error);
                console.error('[ReactFlow.jsx] Error stack:', error.stack);
                setNodes([]);
                setEdges([]);
            }
        }, 100); // 100ms debounce

        return () => clearTimeout(timeoutId);
    }, [tables, relationships, setNodes, setEdges, isLoading, hasValidData]);

    // Function to re-layout nodes when layout direction changes
    const onLayout = useCallback((direction) => {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            nodes,
            edgesState,
            direction
        );

        setNodes([...layoutedNodes]);
        setEdges([...layoutedEdges]);
        setLayoutDirection(direction);
    }, [nodes, edgesState, setNodes, setEdges]);

    const onNodeClick = useCallback((event, node) => {
        setSelectedNode(node.id);
    }, []);

    const handleSelectionChange = useCallback(({ nodes }) => {
        setSelectedNode(nodes && nodes.length > 0 ? nodes[0].id : null);
    }, []);

    const handleKeyDown = useCallback((event) => {
        if (!nodes.length) return;
        const idx = nodes.findIndex(n => n.id === selectedNode);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            const next = nodes[(idx + 1) % nodes.length];
            setSelectedNode(next.id);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            const prev = nodes[(idx - 1 + nodes.length) % nodes.length];
            setSelectedNode(prev.id);
        }
    }, [nodes, selectedNode]);

    const onConnect = useCallback((params) => {
        const newEdge = {
            ...params,
            type: 'smoothstep',
            animated: true,
            style: {
                stroke: '#1e3a8a',
                strokeWidth: 2, // Thinner line for new connections
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
            },
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 16, // Smaller arrow for new connections
                height: 16, // Smaller arrow for new connections
                color: '#1e3a8a',
            },
        };
        setEdges((eds) => [...eds, newEdge]);
    }, [setEdges]);

    const resolvedTheme = theme || 'dark'; // Default to dark theme

    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                position: "fixed",
                top: 0,
                left: 0,
                background: 'rgba(0, 0, 0, 0.5)',
                zIndex: 1000,
                color: '#222',
                transition: 'background 0.2s, color 0.2s'
            }}
            ref={reactFlowWrapper}
            tabIndex={0}
            onKeyDown={handleKeyDown}
        >
            <Card style={{
                width: '95vw',
                height: '90vh',
                maxWidth: '1400px',
                maxHeight: '800px',
                minWidth: '800px',
                minHeight: '600px',
                margin: "20px",
                background: resolvedTheme === 'dark' ? '#181f2a' : "#fff",
                borderRadius: 12,
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
                position: "relative",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <CardContent style={{ padding: 0, position: "relative", width: '100%', height: '100%' }}>
                    <div style={{ width: "100%", height: "100%", background: resolvedTheme === 'dark' ? '#181f2a' : "#fff", borderRadius: 12, position: "relative" }}>
                        {/* Layout Controls */}
                        <div style={{
                            position: 'absolute',
                            top: 15,
                            left: 15,
                            zIndex: 1000,
                            display: 'flex',
                            gap: 8,
                            background: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: 8,
                            padding: 8,
                            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
                        }}>
                            <Button
                                size="sm"
                                variant={layoutDirection === 'TB' ? "default" : "outline"}
                                onClick={() => onLayout('TB')}
                                style={{ fontSize: 11, padding: '4px 8px' }}
                            >
                                Vertical
                            </Button>
                            <Button
                                size="sm"
                                variant={layoutDirection === 'LR' ? "default" : "outline"}
                                onClick={() => onLayout('LR')}
                                style={{ fontSize: 11, padding: '4px 8px' }}
                            >
                                Horizontal
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadFullDiagram('png')}
                                style={{
                                    fontSize: 11,
                                    padding: '4px 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    background: isDownloading ? '#6b7280' : '#10b981',
                                    color: 'white',
                                    border: isDownloading ? '1px solid #6b7280' : '1px solid #10b981',
                                    cursor: isDownloading ? 'not-allowed' : 'pointer',
                                    opacity: isDownloading ? 0.7 : 1,
                                }}
                                title="Download Full Diagram (All nodes and edges) as PNG Image"
                                disabled={nodes.length === 0 || isDownloading}
                            >
                                <HiDownload size={14} />
                                {isDownloading ? 'Downloading...' : 'Download'}
                            </Button>
                        </div>

                        {/* {(nodes.length === 0 || edgesState.length === 0) && (
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                background: 'rgba(255,255,255,0.85)',
                                zIndex: 1000,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#e11d48',
                                fontWeight: 700,
                                fontSize: 22,
                                letterSpacing: 0.2,
                            }}>
                                No relationships or tables to display.<br />
                                <span style={{ fontSize: 15, color: '#334155', fontWeight: 400, marginTop: 8 }}>
                                    (Debug: nodes={nodes.length}, edges={edgesState.length})
                                </span>
                            </div>
                        )} */}
                        <ReactFlow
                            nodes={nodes}
                            edges={edgesState}
                            onNodesChange={onNodesChange}
                            onEdgesChange={onEdgesChange}
                            onNodeClick={onNodeClick}
                            onSelectionChange={handleSelectionChange}
                            nodeTypes={nodeTypes}
                            edgeTypes={edgeTypes}
                            fitView
                            fitViewOptions={{ padding: 0.2 }}
                            style={{ background: resolvedTheme === 'dark' ? '#181f2a' : "#fff", width: "100%", height: "100%", borderRadius: 12 }}
                            onConnect={onConnect}
                            connectionLineStyle={{
                                stroke: '#1e3a8a',
                                strokeWidth: 2, // Thinner connection line
                                strokeDasharray: '5,5',
                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                            }}
                            defaultEdgeOptions={{
                                type: 'step', // Use step edges for cleaner routing and less overlap
                                animated: false, // Disable animation to reduce visual clutter
                                style: {
                                    stroke: '#1e3a8a',
                                    strokeWidth: 2,
                                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                                },
                                markerEnd: {
                                    type: MarkerType.ArrowClosed,
                                    width: 12, // Smaller arrow
                                    height: 12, // Smaller arrow
                                    color: '#1e3a8a',
                                },
                            }}
                            panOnDrag
                            zoomOnScroll
                            zoomOnPinch
                            panOnScrollMode="free"
                            elementsSelectable
                            nodesConnectable
                            nodesDraggable
                            selectNodesOnDrag={false}
                        >
                            <MiniMap
                                pannable
                                zoomable
                                nodeColor={(node) => {
                                    if (selectedNode === node.id) return '#1e3a8a';
                                    return resolvedTheme === 'dark' ? '#64748b' : '#94a3b8';
                                }}
                                nodeStrokeColor={(node) => selectedNode === node.id ? "#1d4ed8" : "#cbd5e1"}
                                nodeStrokeWidth={2}
                                maskColor={resolvedTheme === 'dark' ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.6)"}
                                style={{
                                    background: resolvedTheme === 'dark' ? '#0f172a' : "#f8fafc",
                                    border: `2px solid ${resolvedTheme === 'dark' ? '#334155' : '#e2e8f0'}`,
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                }}
                                position="bottom-right"
                            />
                            <Controls
                                style={{
                                    background: '#ffffff',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                }}
                                position="bottom-left"
                            />
                            <Background
                                color={resolvedTheme === 'dark' ? '#374151' : '#e5e7eb'}
                                gap={16}
                                size={1}
                                variant="dots"
                            />
                        </ReactFlow>
                        <Button
                            style={{
                                position: "absolute",
                                top: 15,
                                right: 15,
                                zIndex: 1000,
                                background: "#dc2626",
                                color: "#fff",
                                border: "none",
                                borderRadius: "50%",
                                width: 40,
                                height: 40,
                                fontSize: 18,
                                fontWeight: 600,
                                cursor: "pointer",
                                boxShadow: "0 4px 12px rgba(220, 38, 38, 0.3)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                            onClick={onClose}
                            aria-label="Close Model"
                        >
                            ×
                        </Button>
                    </div>
                </CardContent>
                {/* Theme dropdown positioned fixed relative to the card */}
                <div style={{
                    position: 'absolute',
                    top: 15,
                    right: 70,
                    zIndex: 1000,
                    pointerEvents: 'auto',
                }}>
                    <div style={{
                        background: '#fff',
                        borderRadius: 10,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        border: '1.5px solid #e5e7eb',
                        minWidth: 140,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                    }}>
                        <select
                            value={theme}
                            onChange={e => setTheme(e.target.value)}
                            style={{
                                background: 'transparent',
                                color: '#222',
                                border: 'none',
                                borderRadius: 12,
                                fontWeight: 500,
                                fontSize: 15,
                                padding: '10px 38px 10px 18px',
                                outline: 'none',
                                cursor: 'pointer',
                                minWidth: 120,
                                appearance: 'none',
                            }}
                            aria-label="Theme"
                        >
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                        </select>
                        <span style={{
                            position: 'absolute',
                            right: 18,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center',
                        }}>
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" style={{ display: 'block' }}>
                                <g>
                                    <path d="M7 8l3-3 3 3" stroke="#222" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M7 12l3 3 3-3" stroke="#222" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </g>
                            </svg>
                        </span>
                    </div>
                </div>
            </Card>
            <style jsx>{`
                @keyframes fadeInTop {
                    from { opacity: 0; transform: translateY(-18px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                @keyframes shine {
                    0% { left: -100%; }
                    50% { left: 100%; }
                    100% { left: 100%; }
                }
                
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.7; }
                }
                
                /* Enhanced ReactFlow Edge Styles */
                .react-flow__edge-path {
                    transition: stroke-width 0.2s ease;
                }
                
                .react-flow__edge:hover .react-flow__edge-path {
                    stroke-width: 3 !important; /* Slightly thicker on hover */
                }
                
                .react-flow__edge.selected .react-flow__edge-path {
                    stroke-width: 4 !important; /* Thicker when selected */
                    filter: drop-shadow(0 0 10px currentColor) !important;
                }
                
                /* Enhanced Handle Styles */
                .react-flow__handle {
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .react-flow__handle:hover {
                    transform: scale(1.3) !important;
                }
                
                .react-flow__handle-connecting {
                    animation: pulse 1s infinite;
                }
                
                /* Enhanced Connection Line */
                .react-flow__connectionline {
                    stroke-dasharray: 8,4;
                    animation: dash 1s linear infinite;
                }
                
                @keyframes dash {
                    to {
                        stroke-dashoffset: -12;
                    }
                }
                
                /* Enhanced Node Selection */
                .react-flow__node.selected {
                    box-shadow: 0 0 0 2px #1e3a8a, 0 8px 25px rgba(59, 130, 246, 0.15) !important;
                }
                
                /* Enhanced Controls Styling */
                .react-flow__controls button {
                    background: #ffffff !important;
                    border: 2px solid #e2e8f0 !important;
                    color: #1e293b !important;
                    transition: all 0.2s ease !important;
                }
                
                .react-flow__controls button:hover {
                    background: #f8fafc !important;
                    border-color: #1e3a8a !important;
                    transform: scale(1.05);
                }
                
                /* Enhanced MiniMap Styling */
                .react-flow__minimap {
                    transition: all 0.2s ease;
                }
                
                .react-flow__minimap:hover {
                    transform: scale(1.02);
                }
            `}</style>
        </div>
    );
}

// Wrapper component with ReactFlow provider
const ModelWithProvider = ({ tables = {}, relationships = [], onClose }) => {
    return (
        <ReactFlowProvider>
            <Model tables={tables} relationships={relationships} onClose={onClose} />
        </ReactFlowProvider>
    );
};

export default ModelWithProvider;
