import React, { useRef, useEffect, useState, useCallback } from "react";
import { CanvasNode, Point, ToolType, Viewport } from "../types/canvas";
import { ViewportTransform } from "../core/viewport";
import { CanvasRenderer } from "../core/renderer";
import { HistoryManager } from "../core/history";
import { CanvasToolbar } from "./CanvasToolbar";

interface InfiniteCanvasProps {
  initialNodes?: CanvasNode[];
  onNodesChange?: (nodes: CanvasNode[]) => void;
}

const DEFAULT_NODES: CanvasNode[] = [
  {
    id: "welcome-card",
    type: "rounded_rectangle",
    x: 100,
    y: 100,
    width: 320,
    height: 140,
    fillColor: "#1e1e24",
    strokeColor: "#3b82f6",
    strokeWidth: 2,
    text: "OmniGraph Infinite Canvas (Tauri 2.0 Core)",
    zIndex: 1,
  },
  {
    id: "note-1",
    type: "sticky_note",
    x: 480,
    y: 100,
    width: 200,
    height: 140,
    fillColor: "#fef08a",
    strokeColor: "#eab308",
    strokeWidth: 1.5,
    text: "Local-First SQLite FTS5 Engine ready.",
    zIndex: 2,
  },
  {
    id: "shape-diamond",
    type: "diamond",
    x: 280,
    y: 300,
    width: 160,
    height: 160,
    fillColor: "#27272a",
    strokeColor: "#a855f7",
    strokeWidth: 2,
    text: "Fast Rust Core",
    zIndex: 3,
  },
];

export const InfiniteCanvas: React.FC<InfiniteCanvasProps> = ({
  initialNodes = DEFAULT_NODES,
  onNodesChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<HistoryManager>(new HistoryManager());

  const [viewport, setViewport] = useState<Viewport>({ x: 100, y: 100, zoom: 1.0 });
  const [nodes, setNodes] = useState<CanvasNode[]>(initialNodes);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>(["welcome-card"]);
  const [activeTool, setActiveTool] = useState<ToolType>("select");

  const [isInteracting, setIsInteracting] = useState(false);
  const [dragStart, setDragStart] = useState<Point>({ x: 0, y: 0 });
  const [activeDraftNode, setActiveDraftNode] = useState<CanvasNode | null>(null);

  // Synchronize state changes with parent
  const updateNodes = useCallback(
    (newNodes: CanvasNode[], recordHistory = true) => {
      if (recordHistory) {
        historyRef.current.pushState(nodes);
      }
      setNodes(newNodes);
      onNodesChange?.(newNodes);
    },
    [nodes, onNodesChange]
  );

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.parentElement?.clientWidth || window.innerWidth;
    const height = canvas.parentElement?.clientHeight || window.innerHeight;

    // Handle high-DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.scale(dpr, dpr);

    const renderNodes = activeDraftNode ? [...nodes, activeDraftNode] : nodes;
    CanvasRenderer.render(ctx, width, height, viewport, renderNodes, selectedNodeIds);
  }, [viewport, nodes, activeDraftNode, selectedNodeIds]);

  // Mouse / Wheel Event Handlers
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      const rect = e.currentTarget.getBoundingClientRect();
      const cursorPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setViewport((prev) => ViewportTransform.zoomAtPoint(prev, cursorPoint, zoomFactor));
    } else {
      // Pan
      setViewport((prev) => ({
        ...prev,
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const screenPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const canvasPoint = ViewportTransform.screenToCanvas(screenPoint, viewport);

    setDragStart(screenPoint);
    setIsInteracting(true);

    if (activeTool === "hand" || e.button === 1 || e.spaceKey) {
      return;
    }

    if (activeTool === "select") {
      // Find clicked node
      const clicked = [...nodes].reverse().find((n) => {
        return (
          canvasPoint.x >= n.x &&
          canvasPoint.x <= n.x + n.width &&
          canvasPoint.y >= n.y &&
          canvasPoint.y <= n.y + n.height
        );
      });

      if (clicked) {
        setSelectedNodeIds([clicked.id]);
      } else {
        setSelectedNodeIds([]);
      }
    } else if (activeTool === "pen") {
      const newNode: CanvasNode = {
        id: "pen-" + Date.now(),
        type: "pen",
        x: canvasPoint.x,
        y: canvasPoint.y,
        width: 0,
        height: 0,
        strokeColor: "#3b82f6",
        strokeWidth: 2.5,
        points: [canvasPoint],
        zIndex: nodes.length + 1,
      };
      setActiveDraftNode(newNode);
    } else {
      // Create new shape
      const newNode: CanvasNode = {
        id: "shape-" + Date.now(),
        type: activeTool,
        x: canvasPoint.x,
        y: canvasPoint.y,
        width: 10,
        height: 10,
        fillColor: activeTool === "sticky_note" ? "#fef08a" : "#27272a",
        strokeColor: activeTool === "sticky_note" ? "#eab308" : "#3b82f6",
        strokeWidth: 2,
        text: activeTool === "text" ? "Type note here..." : undefined,
        zIndex: nodes.length + 1,
      };
      setActiveDraftNode(newNode);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isInteracting) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const currentScreenPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const currentCanvasPoint = ViewportTransform.screenToCanvas(currentScreenPoint, viewport);

    if (activeTool === "hand" || e.buttons === 4) {
      // Panning
      const deltaX = currentScreenPoint.x - dragStart.x;
      const deltaY = currentScreenPoint.y - dragStart.y;
      setViewport((prev) => ({ ...prev, x: prev.x + deltaX, y: prev.y + deltaY }));
      setDragStart(currentScreenPoint);
    } else if (activeDraftNode) {
      if (activeDraftNode.type === "pen") {
        setActiveDraftNode((prev) =>
          prev
            ? {
                ...prev,
                points: [...(prev.points || []), currentCanvasPoint],
              }
            : null
        );
      } else {
        const startCanvasPoint = ViewportTransform.screenToCanvas(dragStart, viewport);
        const width = currentCanvasPoint.x - startCanvasPoint.x;
        const height = currentCanvasPoint.y - startCanvasPoint.y;

        setActiveDraftNode((prev) =>
          prev
            ? {
                ...prev,
                x: width >= 0 ? startCanvasPoint.x : currentCanvasPoint.x,
                y: height >= 0 ? startCanvasPoint.y : currentCanvasPoint.y,
                width: Math.abs(width),
                height: Math.abs(height),
              }
            : null
        );
      }
    } else if (activeTool === "select" && selectedNodeIds.length > 0) {
      // Dragging selected node
      const deltaCanvasX = (currentScreenPoint.x - dragStart.x) / viewport.zoom;
      const deltaCanvasY = (currentScreenPoint.y - dragStart.y) / viewport.zoom;

      setNodes((prev) =>
        prev.map((n) =>
          selectedNodeIds.includes(n.id)
            ? { ...n, x: n.x + deltaCanvasX, y: n.y + deltaCanvasY }
            : n
        )
      );
      setDragStart(currentScreenPoint);
    }
  };

  const handleMouseUp = () => {
    if (!isInteracting) return;
    setIsInteracting(false);

    if (activeDraftNode) {
      if (activeDraftNode.width > 5 || activeDraftNode.height > 5 || activeDraftNode.points) {
        updateNodes([...nodes, activeDraftNode]);
        setSelectedNodeIds([activeDraftNode.id]);
      }
      setActiveDraftNode(null);
      setActiveTool("select");
    }
  };

  const handleUndo = () => {
    const prevState = historyRef.current.undo(nodes);
    if (prevState) {
      setNodes(prevState);
      onNodesChange?.(prevState);
    }
  };

  const handleRedo = () => {
    const nextState = historyRef.current.redo(nodes);
    if (nextState) {
      setNodes(nextState);
      onNodesChange?.(nextState);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          display: "block",
          cursor: activeTool === "hand" ? "grab" : activeTool === "pen" ? "crosshair" : "default",
        }}
      />
      <CanvasToolbar
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyRef.current.canUndo()}
        canRedo={historyRef.current.canRedo()}
        zoom={viewport.zoom}
        onResetZoom={() => setViewport((prev) => ({ ...prev, zoom: 1.0 }))}
      />
    </div>
  );
};
