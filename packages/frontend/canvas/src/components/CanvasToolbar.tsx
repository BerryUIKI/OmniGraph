import React from "react";
import { ToolType } from "../types/canvas";

interface CanvasToolbarProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onResetZoom: () => void;
}

const TOOLS: { type: ToolType; label: string; icon: string; key: string }[] = [
  { type: "select", label: "Select (V)", icon: "↖", key: "V" },
  { type: "hand", label: "Pan Canvas (H)", icon: "✋", key: "H" },
  { type: "pen", label: "Pen (P)", icon: "✏️", key: "P" },
  { type: "rectangle", label: "Rectangle (R)", icon: "▭", key: "R" },
  { type: "ellipse", label: "Ellipse (O)", icon: "◯", key: "O" },
  { type: "diamond", label: "Diamond (D)", icon: "◇", key: "D" },
  { type: "sticky_note", label: "Sticky Note (N)", icon: "📝", key: "N" },
  { type: "text", label: "Text Card (T)", icon: "T", key: "T" },
];

export const CanvasToolbar: React.FC<CanvasToolbarProps> = ({
  activeTool,
  onSelectTool,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  zoom,
  onResetZoom,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 12px",
        backgroundColor: "rgba(26, 26, 30, 0.9)",
        border: "1px solid #3f3f46",
        borderRadius: "12px",
        backdropFilter: "blur(16px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
        zIndex: 100,
      }}
    >
      <div style={{ display: "flex", gap: "4px" }}>
        {TOOLS.map((t) => {
          const isActive = activeTool === t.type;
          return (
            <button
              key={t.type}
              onClick={() => onSelectTool(t.type)}
              title={t.label}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "15px",
                cursor: "pointer",
                backgroundColor: isActive ? "#3b82f6" : "transparent",
                color: isActive ? "#ffffff" : "#a1a1aa",
                transition: "all 0.15s ease",
              }}
            >
              {t.icon}
            </button>
          );
        })}
      </div>

      <div style={{ width: "1px", height: "20px", backgroundColor: "#3f3f46", margin: "0 4px" }} />

      <div style={{ display: "flex", gap: "4px" }}>
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "transparent",
            color: canUndo ? "#f4f4f6" : "#52525b",
            cursor: canUndo ? "pointer" : "default",
          }}
        >
          ↩
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "transparent",
            color: canRedo ? "#f4f4f6" : "#52525b",
            cursor: canRedo ? "pointer" : "default",
          }}
        >
          ↪
        </button>
      </div>

      <div style={{ width: "1px", height: "20px", backgroundColor: "#3f3f46", margin: "0 4px" }} />

      <button
        onClick={onResetZoom}
        title="Reset Zoom to 100%"
        style={{
          padding: "4px 8px",
          borderRadius: "6px",
          border: "none",
          backgroundColor: "transparent",
          color: "#a1a1aa",
          fontSize: "12px",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {Math.round(zoom * 100)}%
      </button>
    </div>
  );
};
