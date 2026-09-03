import { Point, Viewport } from '../types/canvas';

export class ViewportTransform {
  static screenToCanvas(screenPoint: Point, viewport: Viewport): Point {
    return {
      x: (screenPoint.x - viewport.x) / viewport.zoom,
      y: (screenPoint.y - viewport.y) / viewport.zoom,
    };
  }

  static canvasToScreen(canvasPoint: Point, viewport: Viewport): Point {
    return {
      x: canvasPoint.x * viewport.zoom + viewport.x,
      y: canvasPoint.y * viewport.zoom + viewport.y,
    };
  }

  static clampZoom(zoom: number, min = 0.1, max = 10.0): number {
    return Math.min(Math.max(zoom, min), max);
  }

  static zoomAtPoint(
    currentViewport: Viewport,
    cursorScreenPoint: Point,
    deltaZoom: number
  ): Viewport {
    const newZoom = this.clampZoom(currentViewport.zoom * deltaZoom);
    const canvasPoint = this.screenToCanvas(cursorScreenPoint, currentViewport);

    return {
      zoom: newZoom,
      x: cursorScreenPoint.x - canvasPoint.x * newZoom,
      y: cursorScreenPoint.y - canvasPoint.y * newZoom,
    };
  }
}
