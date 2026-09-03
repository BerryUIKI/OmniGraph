export type ToolType =
  | 'select'
  | 'hand'
  | 'pen'
  | 'rectangle'
  | 'rounded_rectangle'
  | 'ellipse'
  | 'diamond'
  | 'sticky_note'
  | 'text'
  | 'connector';

export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number; // 0.1 to 10.0 (10% to 1000%)
}

export interface CanvasNode {
  id: string;
  type: ToolType | 'card';
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacity?: number;
  points?: Point[]; // For freehand pen
  targetNodeId?: string; // For connector edges
  sourceNodeId?: string;
  zIndex: number;
}

export interface CanvasState {
  viewport: Viewport;
  activeTool: ToolType;
  nodes: CanvasNode[];
  selectedNodeIds: string[];
  isPanning: boolean;
  isDrawing: boolean;
  activeColor: string;
  activeStrokeWidth: number;
  snapToGrid: boolean;
}
