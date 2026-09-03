import React, { useRef, useEffect, useState } from 'react';
import { useWorkspaceStore } from '../store/workspace-store';
import { GraphLink } from '../core/wikilinks';

interface SimNode {
  id: string;
  title: string;
  type: 'doc' | 'canvas_node';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  degree: number;
}

interface SimLink {
  source: SimNode;
  target: SimNode;
}

export const GlobalGraphView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { documents, setActiveDoc, setMode, graphLinks } = useWorkspaceStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [repulsionStrength, setRepulsionStrength] = useState(250);
  const [showOrphans, setShowOrphans] = useState(true);

  const nodesRef = useRef<SimNode[]>([]);
  const linksRef = useRef<SimLink[]>([]);
  const transformRef = useRef({ x: 0, y: 0, scale: 1.0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const draggedNodeRef = useRef<SimNode | null>(null);

  // Initialize simulation graph data
  useEffect(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Compute degree
    const degrees: Record<string, number> = {};
    for (const link of graphLinks) {
      degrees[link.sourceId] = (degrees[link.sourceId] || 0) + 1;
      degrees[link.targetId] = (degrees[link.targetId] || 0) + 1;
    }

    const simNodes: SimNode[] = documents.map((doc, idx) => {
      const degree = degrees[doc.id] || 0;
      const angle = (idx / documents.length) * Math.PI * 2;
      const radius = 120 + Math.random() * 80;
      return {
        id: doc.id,
        title: doc.title,
        type: doc.mode === 'edgeless' ? 'canvas_node' : 'doc',
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        radius: Math.max(7, Math.min(22, 7 + degree * 3)),
        color: doc.mode === 'edgeless' ? '#818cf8' : '#38bdf8',
        degree,
      };
    });

    const simLinks: SimLink[] = [];
    for (const link of graphLinks) {
      const src = simNodes.find(n => n.id === link.sourceId);
      const tgt = simNodes.find(n => n.id === link.targetId);
      if (src && tgt) {
        simLinks.push({ source: src, target: tgt });
      }
    }

    nodesRef.current = simNodes;
    linksRef.current = simLinks;
    transformRef.current = { x: 0, y: 0, scale: 1.0 };
  }, [documents, graphLinks]);

  // Physics animation loop
  useEffect(() => {
    let animId: number;

    const runPhysics = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Center Gravity
      for (const n of nodes) {
        const dx = centerX - n.x;
        const dy = centerY - n.y;
        n.vx += dx * 0.0008;
        n.vy += dy * 0.0008;
      }

      // 2. Many-body Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 500) {
            const force = (repulsionStrength / (dist * dist)) * 2;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            a.vx -= fx;
            a.vy -= fy;
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      // 3. Spring Link Attraction
      const targetDist = 120;
      for (const link of links) {
        const a = link.source;
        const b = link.target;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - targetDist) * 0.04;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx += fx;
        a.vy += fy;
        b.vx -= fx;
        b.vy -= fy;
      }

      // 4. Velocity damping & position update
      for (const n of nodes) {
        if (n !== draggedNodeRef.current) {
          n.vx *= 0.88;
          n.vy *= 0.88;
          n.x += n.vx;
          n.y += n.vy;
        }
      }

      // Render
      renderGraph();
      animId = requestAnimationFrame(runPhysics);
    };

    const renderGraph = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { x: tx, y: ty, scale } = transformRef.current;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = '#121214';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(scale, scale);

      const nodes = showOrphans
        ? nodesRef.current
        : nodesRef.current.filter(n => n.degree > 0);
      const links = linksRef.current;

      // Draw links
      for (const link of links) {
        const isConnectedToHovered =
          hoveredNodeId &&
          (link.source.id === hoveredNodeId ||
            link.target.id === hoveredNodeId);

        ctx.strokeStyle = isConnectedToHovered
          ? 'rgba(96, 165, 250, 0.9)'
          : 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = isConnectedToHovered ? 2.5 : 1.2;

        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
        ctx.stroke();
      }

      // Draw nodes
      for (const node of nodes) {
        const isHovered = hoveredNodeId === node.id;
        const isMatchSearch =
          searchQuery.trim() !== '' &&
          node.title.toLowerCase().includes(searchQuery.toLowerCase());

        ctx.save();
        if (isHovered || isMatchSearch) {
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 16;
        }

        // Node circle
        ctx.fillStyle = isMatchSearch ? '#f59e0b' : node.color;
        ctx.beginPath();
        ctx.arc(
          node.x,
          node.y,
          isHovered ? node.radius + 3 : node.radius,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.shadowColor = 'transparent';

        // Stroke
        ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.stroke();

        // Node label
        ctx.fillStyle = isHovered || isMatchSearch ? '#ffffff' : '#a1a1aa';
        ctx.font = `${isHovered ? 'bold ' : ''}12px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(node.title, node.x, node.y + node.radius + 14);

        ctx.restore();
      }

      ctx.restore();
    };

    animId = requestAnimationFrame(runPhysics);
    return () => cancelAnimationFrame(animId);
  }, [repulsionStrength, showOrphans, hoveredNodeId, searchQuery]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth - 260;
        canvasRef.current.height = window.innerHeight - 40;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getScreenToSimPoint = (screenX: number, screenY: number) => {
    const { x, y, scale } = transformRef.current;
    return {
      x: (screenX - x) / scale,
      y: (screenY - y) / scale,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = getScreenToSimPoint(
      e.clientX - rect.left,
      e.clientY - rect.top
    );

    const clicked = nodesRef.current.find(n => {
      const dx = pos.x - n.x;
      const dy = pos.y - n.y;
      return Math.sqrt(dx * dx + dy * dy) <= n.radius + 5;
    });

    if (clicked) {
      draggedNodeRef.current = clicked;
    } else {
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = getScreenToSimPoint(
      e.clientX - rect.left,
      e.clientY - rect.top
    );

    if (draggedNodeRef.current) {
      draggedNodeRef.current.x = pos.x;
      draggedNodeRef.current.y = pos.y;
      draggedNodeRef.current.vx = 0;
      draggedNodeRef.current.vy = 0;
    } else if (isDraggingRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      transformRef.current.x += dx;
      transformRef.current.y += dy;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    } else {
      const hovered = nodesRef.current.find(n => {
        const dx = pos.x - n.x;
        const dy = pos.y - n.y;
        return Math.sqrt(dx * dx + dy * dy) <= n.radius + 5;
      });
      setHoveredNodeId(hovered ? hovered.id : null);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggedNodeRef.current) {
      draggedNodeRef.current = null;
    }
    isDraggingRef.current = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = getScreenToSimPoint(
      e.clientX - rect.left,
      e.clientY - rect.top
    );

    const clicked = nodesRef.current.find(n => {
      const dx = pos.x - n.x;
      const dy = pos.y - n.y;
      return Math.sqrt(dx * dx + dy * dy) <= n.radius + 5;
    });

    if (clicked) {
      setActiveDoc(clicked.id);
      setMode(clicked.type === 'canvas_node' ? 'edgeless' : 'doc');
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    transformRef.current.scale = Math.min(
      Math.max(0.2, transformRef.current.scale * factor),
      4.0
    );
  };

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
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onWheel={handleWheel}
        style={{ display: 'block', cursor: hoveredNodeId ? 'pointer' : 'grab' }}
      />

      {/* Graph Control Panel */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          width: '260px',
          padding: '16px',
          backgroundColor: 'rgba(26, 26, 30, 0.9)',
          border: '1px solid #3f3f46',
          borderRadius: '12px',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div
          style={{
            fontSize: '13px',
            fontWeight: 700,
            color: '#f4f4f6',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>🌐 Global Knowledge Graph</span>
          <span style={{ color: '#60a5fa' }}>
            {nodesRef.current.length} Nodes
          </span>
        </div>

        <input
          type="text"
          placeholder="Filter nodes..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{
            padding: '6px 10px',
            backgroundColor: '#18181b',
            border: '1px solid #3f3f46',
            borderRadius: '6px',
            color: '#f4f4f6',
            fontSize: '12px',
            outline: 'none',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#a1a1aa',
          }}
        >
          <span>Show Orphans</span>
          <input
            type="checkbox"
            checked={showOrphans}
            onChange={e => setShowOrphans(e.target.checked)}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            fontSize: '12px',
            color: '#a1a1aa',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Repulsion Force</span>
            <span>{repulsionStrength}</span>
          </div>
          <input
            type="range"
            min="50"
            max="600"
            value={repulsionStrength}
            onChange={e => setRepulsionStrength(Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
};
