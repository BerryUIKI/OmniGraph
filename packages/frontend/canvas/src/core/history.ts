import { CanvasNode } from "../types/canvas";

export class HistoryManager {
  private undoStack: CanvasNode[][] = [];
  private redoStack: CanvasNode[][] = [];
  private maxHistory: number;

  constructor(maxHistory = 50) {
    this.maxHistory = maxHistory;
  }

  pushState(nodes: CanvasNode[]) {
    this.undoStack.push(JSON.parse(JSON.stringify(nodes)));
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo(currentNodes: CanvasNode[]): CanvasNode[] | null {
    if (this.undoStack.length === 0) return null;
    this.redoStack.push(JSON.parse(JSON.stringify(currentNodes)));
    return this.undoStack.pop() || null;
  }

  redo(currentNodes: CanvasNode[]): CanvasNode[] | null {
    if (this.redoStack.length === 0) return null;
    this.undoStack.push(JSON.parse(JSON.stringify(currentNodes)));
    return this.redoStack.pop() || null;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
}
