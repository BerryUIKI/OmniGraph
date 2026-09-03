import { CanvasNode, Viewport } from '../types/canvas';

export class CanvasRenderer {
  static render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    viewport: Viewport,
    nodes: CanvasNode[],
    selectedNodeIds: string[]
  ) {
    ctx.save();
    ctx.clearRect(0, 0, width, height);

    // Draw infinite dot grid
    this.drawDotGrid(ctx, width, height, viewport);

    // Apply viewport transform matrix
    ctx.translate(viewport.x, viewport.y);
    ctx.scale(viewport.zoom, viewport.zoom);

    // Sort nodes by zIndex
    const sortedNodes = [...nodes].sort((a, b) => a.zIndex - b.zIndex);

    // First pass: render connectors
    for (const node of sortedNodes) {
      if (node.type === 'connector') {
        this.drawConnector(ctx, node, nodes, selectedNodeIds.includes(node.id));
      }
    }

    // Second pass: render shapes & cards
    for (const node of sortedNodes) {
      if (node.type !== 'connector') {
        const isSelected = selectedNodeIds.includes(node.id);
        this.drawNode(ctx, node, isSelected);
      }
    }

    ctx.restore();
  }

  private static drawDotGrid(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    viewport: Viewport
  ) {
    const gridSize = 28 * viewport.zoom;
    if (gridSize < 10) return;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    const startX = viewport.x % gridSize;
    const startY = viewport.y % gridSize;

    for (let x = startX; x < width; x += gridSize) {
      for (let y = startY; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private static drawConnector(
    ctx: CanvasRenderingContext2D,
    connector: CanvasNode,
    allNodes: CanvasNode[],
    isSelected: boolean
  ) {
    let startX = connector.x;
    let startY = connector.y;
    let endX = connector.x + connector.width;
    let endY = connector.y + connector.height;

    // If connected to source/target nodes, dynamically compute center/edge anchor points
    if (connector.sourceNodeId) {
      const src = allNodes.find(n => n.id === connector.sourceNodeId);
      if (src) {
        startX = src.x + src.width;
        startY = src.y + src.height / 2;
      }
    }

    if (connector.targetNodeId) {
      const tgt = allNodes.find(n => n.id === connector.targetNodeId);
      if (tgt) {
        endX = tgt.x;
        endY = tgt.y + tgt.height / 2;
      }
    }

    ctx.save();
    ctx.strokeStyle = isSelected
      ? '#60a5fa'
      : connector.strokeColor || '#818cf8';
    ctx.lineWidth = isSelected ? 3 : connector.strokeWidth || 2;
    ctx.fillStyle = ctx.strokeStyle;

    const dx = endX - startX;
    const dy = endY - startY;
    const cp1x = startX + dx / 2;
    const cp1y = startY;
    const cp2x = startX + dx / 2;
    const cp2y = endY;

    // Draw cubic Bézier curve
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();

    // Draw Arrowhead at end
    const angle = Math.atan2(endY - cp2y, endX - cp2x);
    const arrowLen = 10;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowLen * Math.cos(angle - Math.PI / 6),
      endY - arrowLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      endX - arrowLen * Math.cos(angle + Math.PI / 6),
      endY - arrowLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();

    // Render connector text if present
    if (connector.text) {
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;
      ctx.fillStyle = '#1e1e24';
      ctx.fillRect(midX - 30, midY - 12, 60, 24);
      ctx.fillStyle = '#f4f4f6';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(connector.text, midX, midY);
    }

    ctx.restore();
  }

  private static drawNode(
    ctx: CanvasRenderingContext2D,
    node: CanvasNode,
    isSelected: boolean
  ) {
    ctx.save();
    ctx.globalAlpha = node.opacity ?? 1.0;
    ctx.fillStyle = node.fillColor ?? '#27272a';
    ctx.strokeStyle = node.strokeColor ?? (isSelected ? '#3b82f6' : '#52525b');
    ctx.lineWidth = node.strokeWidth ?? (isSelected ? 2 : 1.5);

    switch (node.type) {
      case 'rectangle':
        ctx.beginPath();
        ctx.rect(node.x, node.y, node.width, node.height);
        ctx.fill();
        ctx.stroke();
        break;

      case 'rounded_rectangle':
      case 'card':
        this.drawRoundedRect(ctx, node.x, node.y, node.width, node.height, 8);
        ctx.fill();
        ctx.stroke();
        break;

      case 'ellipse':
        ctx.beginPath();
        ctx.ellipse(
          node.x + node.width / 2,
          node.y + node.height / 2,
          Math.abs(node.width / 2),
          Math.abs(node.height / 2),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
        break;

      case 'diamond':
        ctx.beginPath();
        ctx.moveTo(node.x + node.width / 2, node.y);
        ctx.lineTo(node.x + node.width, node.y + node.height / 2);
        ctx.lineTo(node.x + node.width / 2, node.y + node.height);
        ctx.lineTo(node.x, node.y + node.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'sticky_note':
        ctx.fillStyle = node.fillColor ?? '#fef08a';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        this.drawRoundedRect(ctx, node.x, node.y, node.width, node.height, 4);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.stroke();
        break;

      case 'pen':
        if (node.points && node.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(node.points[0].x, node.points[0].y);
          for (let i = 1; i < node.points.length; i++) {
            ctx.lineTo(node.points[i].x, node.points[i].y);
          }
          ctx.stroke();
        }
        break;
    }

    // Render node text label
    if (node.text) {
      ctx.fillStyle = node.type === 'sticky_note' ? '#854d0e' : '#f4f4f6';
      ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(
        node.text,
        node.x + node.width / 2,
        node.y + node.height / 2
      );
    }

    // Draw selection handles if selected
    if (isSelected) {
      this.drawSelectionOutline(ctx, node);
    }

    ctx.restore();
  }

  private static drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  private static drawSelectionOutline(
    ctx: CanvasRenderingContext2D,
    node: CanvasNode
  ) {
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(node.x - 4, node.y - 4, node.width + 8, node.height + 8);
    ctx.setLineDash([]);

    // Corner handle dots
    ctx.fillStyle = '#3b82f6';
    const handles = [
      { x: node.x - 4, y: node.y - 4 },
      { x: node.x + node.width + 4, y: node.y - 4 },
      { x: node.x - 4, y: node.y + node.height + 4 },
      { x: node.x + node.width + 4, y: node.y + node.height + 4 },
    ];
    for (const h of handles) {
      ctx.beginPath();
      ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
