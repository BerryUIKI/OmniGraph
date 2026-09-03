import { CanvasNode, Viewport } from '../types/canvas';
import { CanvasRenderer } from './renderer';

export class CanvasExportManager {
  static exportToJson(nodes: CanvasNode[]): string {
    const data = {
      app: 'OmniGraph',
      version: '0.27.0',
      timestamp: Date.now(),
      nodes,
    };
    return JSON.stringify(data, null, 2);
  }

  static importFromJson(jsonString: string): CanvasNode[] {
    const data = JSON.parse(jsonString);
    if (data && Array.isArray(data.nodes)) {
      return data.nodes;
    }
    throw new Error('Invalid OmniGraph graph file format');
  }

  static exportToPngDataUrl(nodes: CanvasNode[]): string {
    if (nodes.length === 0) return '';

    // Compute bounding box
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
    }

    const padding = 40;
    const width = Math.max(200, maxX - minX + padding * 2);
    const height = Math.max(200, maxY - minY + padding * 2);

    const canvas = document.createElement('canvas');
    const dpr = 2; // High-res export
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, width, height);

    const exportViewport: Viewport = {
      x: -minX + padding,
      y: -minY + padding,
      zoom: 1.0,
    };

    CanvasRenderer.render(ctx, width, height, exportViewport, nodes, []);
    return canvas.toDataURL('image/png');
  }

  static downloadFile(
    filename: string,
    content: string,
    mimeType = 'text/plain'
  ) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  static downloadDataUrl(filename: string, dataUrl: string) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
