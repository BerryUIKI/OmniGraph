import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CanvasNode, Point, ToolType, Viewport } from '../types/canvas';
import { ViewportTransform } from '../core/viewport';
import { CanvasRenderer } from '../core/renderer';
import { HistoryManager } from '../core/history';
import { CanvasExportManager } from '../core/export';
import { CanvasToolbar } from './CanvasToolbar';

interface InfiniteCanvasProps {
  initialNodes?: CanvasNode[];
  onNodesChange?: (nodes: CanvasNode[]) => void;
}

const DEFAULT_NODES: CanvasNode[] = [
  {
    id: 'welcome-card',
    type: 'rounded_rectangle',
    x: 100,
    y: 100,
    width: 320,
    height: 140,
    fillColor: '#1e1e24',
    strokeColor: '#3b82f6',
    strokeWidth: 2,
    text: 'OmniGraph Infinite Canvas (Tauri 2.0 Core)',
    zIndex: 1,
  },
  {
    id: 'note-1',
    type: 'sticky_note',
    x: 520,
    y: 100,
    width: 220,
    height: 140,
    fillColor: '#fef08a',
    strokeColor: '#eab308',
    strokeWidth: 1.5,
    text: 'Local-First SQLite FTS5 Search ready.',
    zIndex: 2,
  },
  {
    id: 'connector-1',
    type: 'connector',
    x: 420,
    y: 170,
    width: 100,
    height: 0,
    sourceNodeId: 'welcome-card',
    targetNodeId: 'note-1',
    strokeColor: '#60a5fa',
    strokeWidth: 2,
    zIndex: 3,
  },
];

export const InfiniteCanvas: React.FC<InfiniteCanvasProps> = ({
  initialNodes = DEFAULT_NODES,
  onNodesChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<HistoryManager>(new HistoryManager());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [viewport, setViewport] = useState<Viewport>({
    x: 100,
    y: 100,
    zoom: 1.0,
  });
  const [nodes, setNodes] = useState<CanvasNode[]>(initialNodes);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([
    'welcome-card',
  ]);
  const [activeTool, setActiveTool] = useState<ToolType>('select');

  const [isInteracting, setIsInteracting] = useState(false);
  const [dragStart, setDragStart] = useState<Point>({ x: 0, y: 0 });
  const [activeDraftNode, setActiveDraftNode] = useState<CanvasNode | null>(
    null
  );
  const [connectorSourceId, setConnectorSourceId] = useState<string | null>(
    null
  );

  // Inline editing state
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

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

  // Sync initial nodes when loaded externally (e.g. from SQLite)
  useEffect(() => {
    if (initialNodes && initialNodes.length > 0) {
      setNodes(initialNodes);
    }
  }, [initialNodes]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.parentElement?.clientWidth || window.innerWidth;
    const height = canvas.parentElement?.clientHeight || window.innerHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.scale(dpr, dpr);

    const renderNodes = activeDraftNode ? [...nodes, activeDraftNode] : nodes;
    CanvasRenderer.render(
      ctx,
      width,
      height,
      viewport,
      renderNodes,
      selectedNodeIds
    );
  }, [viewport, nodes, activeDraftNode, selectedNodeIds]);

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      const rect = e.currentTarget.getBoundingClientRect();
      const cursorPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setViewport(prev =>
        ViewportTransform.zoomAtPoint(prev, cursorPoint, zoomFactor)
      );
    } else {
      setViewport(prev => ({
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

    if (activeTool === 'hand' || e.button === 1) {
      return;
    }

    if (activeTool === 'select') {
      const clicked = [...nodes].reverse().find(n => {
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
        if (editingNodeId) {
          commitEditingText();
        }
      }
    } else if (activeTool === 'connector') {
      // Find source node
      const clicked = [...nodes].reverse().find(n => {
        return (
          canvasPoint.x >= n.x &&
          canvasPoint.x <= n.x + n.width &&
          canvasPoint.y >= n.y &&
          canvasPoint.y <= n.y + n.height
        );
      });

      if (clicked) {
        setConnectorSourceId(clicked.id);
        const newConnector: CanvasNode = {
          id: 'connector-' + Date.now(),
          type: 'connector',
          x: clicked.x + clicked.width,
          y: clicked.y + clicked.height / 2,
          width: 20,
          height: 0,
          sourceNodeId: clicked.id,
          strokeColor: '#60a5fa',
          strokeWidth: 2,
          zIndex: nodes.length + 1,
        };
        setActiveDraftNode(newConnector);
      }
    } else if (activeTool === 'pen') {
      const newNode: CanvasNode = {
        id: 'pen-' + Date.now(),
        type: 'pen',
        x: canvasPoint.x,
        y: canvasPoint.y,
        width: 0,
        height: 0,
        strokeColor: '#3b82f6',
        strokeWidth: 2.5,
        points: [canvasPoint],
        zIndex: nodes.length + 1,
      };
      setActiveDraftNode(newNode);
    } else {
      // Create new shape
      const newNode: CanvasNode = {
        id: 'shape-' + Date.now(),
        type: activeTool,
        x: canvasPoint.x,
        y: canvasPoint.y,
        width: 10,
        height: 10,
        fillColor: activeTool === 'sticky_note' ? '#fef08a' : '#27272a',
        strokeColor: activeTool === 'sticky_note' ? '#eab308' : '#3b82f6',
        strokeWidth: 2,
        text: activeTool === 'text' ? 'Type note...' : undefined,
        zIndex: nodes.length + 1,
      };
      setActiveDraftNode(newNode);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const screenPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const canvasPoint = ViewportTransform.screenToCanvas(screenPoint, viewport);

    const clicked = [...nodes].reverse().find(n => {
      return (
        canvasPoint.x >= n.x &&
        canvasPoint.x <= n.x + n.width &&
        canvasPoint.y >= n.y &&
        canvasPoint.y <= n.y + n.height
      );
    });

    if (clicked && clicked.type !== 'connector' && clicked.type !== 'pen') {
      setEditingNodeId(clicked.id);
      setEditingText(clicked.text || '');
    }
  };

  const commitEditingText = () => {
    if (!editingNodeId) return;
    setNodes(prev =>
      prev.map(n => (n.id === editingNodeId ? { ...n, text: editingText } : n))
    );
    updateNodes(
      nodes.map(n => (n.id === editingNodeId ? { ...n, text: editingText } : n))
    );
    setEditingNodeId(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isInteracting) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const currentScreenPoint = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    const currentCanvasPoint = ViewportTransform.screenToCanvas(
      currentScreenPoint,
      viewport
    );

    if (activeTool === 'hand' || e.buttons === 4) {
      const deltaX = currentScreenPoint.x - dragStart.x;
      const deltaY = currentScreenPoint.y - dragStart.y;
      setViewport(prev => ({
        ...prev,
        x: prev.x + deltaX,
        y: prev.y + deltaY,
      }));
      setDragStart(currentScreenPoint);
    } else if (activeDraftNode) {
      if (activeDraftNode.type === 'pen') {
        setActiveDraftNode(prev =>
          prev
            ? { ...prev, points: [...(prev.points || []), currentCanvasPoint] }
            : null
        );
      } else if (activeDraftNode.type === 'connector') {
        setActiveDraftNode(prev =>
          prev
            ? {
                ...prev,
                width: currentCanvasPoint.x - prev.x,
                height: currentCanvasPoint.y - prev.y,
              }
            : null
        );
      } else {
        const startCanvasPoint = ViewportTransform.screenToCanvas(
          dragStart,
          viewport
        );
        const width = currentCanvasPoint.x - startCanvasPoint.x;
        const height = currentCanvasPoint.y - startCanvasPoint.y;

        setActiveDraftNode(prev =>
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
    } else if (activeTool === 'select' && selectedNodeIds.length > 0) {
      const deltaCanvasX = (currentScreenPoint.x - dragStart.x) / viewport.zoom;
      const deltaCanvasY = (currentScreenPoint.y - dragStart.y) / viewport.zoom;

      setNodes(prev =>
        prev.map(n =>
          selectedNodeIds.includes(n.id)
            ? { ...n, x: n.x + deltaCanvasX, y: n.y + deltaCanvasY }
            : n
        )
      );
      setDragStart(currentScreenPoint);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isInteracting) return;
    setIsInteracting(false);

    if (activeDraftNode) {
      if (activeDraftNode.type === 'connector') {
        const rect = e.currentTarget.getBoundingClientRect();
        const screenPoint = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
        const canvasPoint = ViewportTransform.screenToCanvas(
          screenPoint,
          viewport
        );

        // Find target node under release
        const targetNode = [...nodes].reverse().find(n => {
          return (
            n.id !== connectorSourceId &&
            canvasPoint.x >= n.x &&
            canvasPoint.x <= n.x + n.width &&
            canvasPoint.y >= n.y &&
            canvasPoint.y <= n.y + n.height
          );
        });

        if (targetNode) {
          const finalConnector = {
            ...activeDraftNode,
            targetNodeId: targetNode.id,
          };
          updateNodes([...nodes, finalConnector]);
        }
        setConnectorSourceId(null);
      } else if (
        activeDraftNode.width > 5 ||
        activeDraftNode.height > 5 ||
        activeDraftNode.points
      ) {
        updateNodes([...nodes, activeDraftNode]);
        setSelectedNodeIds([activeDraftNode.id]);
      }
      setActiveDraftNode(null);
      setActiveTool('select');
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

  const handleExportPng = () => {
    const dataUrl = CanvasExportManager.exportToPngDataUrl(nodes);
    if (dataUrl) {
      CanvasExportManager.downloadDataUrl('omnigraph-canvas.png', dataUrl);
    }
  };

  const handleExportJson = () => {
    const json = CanvasExportManager.exportToJson(nodes);
    CanvasExportManager.downloadFile(
      'workspace-graph.omnigraph',
      json,
      'application/json'
    );
  };

  const handleImportJson = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const content = event.target?.result as string;
        const importedNodes = CanvasExportManager.importFromJson(content);
        updateNodes(importedNodes);
      } catch (err) {
        alert('Failed to import OmniGraph file: ' + err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Find node currently being edited to compute screen positioning
  const editingNode = nodes.find(n => n.id === editingNodeId);
  const editingScreenPos = editingNode
    ? ViewportTransform.canvasToScreen(
        { x: editingNode.x, y: editingNode.y },
        viewport
      )
    : null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          display: 'block',
          cursor:
            activeTool === 'hand'
              ? 'grab'
              : activeTool === 'pen' || activeTool === 'connector'
                ? 'crosshair'
                : 'default',
        }}
      />

      {/* Inline Text Editor Overlay */}
      {editingNode && editingScreenPos && (
        <textarea
          autoFocus
          value={editingText}
          onChange={e => setEditingText(e.target.value)}
          onBlur={commitEditingText}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commitEditingText();
            } else if (e.key === 'Escape') {
              setEditingNodeId(null);
            }
          }}
          style={{
            position: 'absolute',
            left: editingScreenPos.x + 'px',
            top: editingScreenPos.y + 'px',
            width: Math.max(120, editingNode.width * viewport.zoom) + 'px',
            height: Math.max(60, editingNode.height * viewport.zoom) + 'px',
            backgroundColor:
              editingNode.type === 'sticky_note' ? '#fef08a' : '#1e1e24',
            color: editingNode.type === 'sticky_note' ? '#854d0e' : '#f4f4f6',
            border: '2px solid #3b82f6',
            borderRadius: '6px',
            padding: '8px',
            fontSize: 14 * viewport.zoom + 'px',
            outline: 'none',
            resize: 'none',
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            zIndex: 200,
          }}
        />
      )}

      {/* Hidden File Input for JSON Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".omnigraph,.json"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      <CanvasToolbar
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyRef.current.canUndo()}
        canRedo={historyRef.current.canRedo()}
        zoom={viewport.zoom}
        onResetZoom={() => setViewport(prev => ({ ...prev, zoom: 1.0 }))}
        onExportPng={handleExportPng}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />
    </div>
  );
};
