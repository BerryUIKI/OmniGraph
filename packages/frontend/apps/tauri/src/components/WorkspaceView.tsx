import React from "react";
import { useWorkspaceStore } from "../store/workspace-store";
import { InfiniteCanvas, CanvasNode } from "@omnigraph/canvas";

export const WorkspaceView: React.FC = () => {
  const { activeDocId, documents, currentMode, currentWorkspaceId } = useWorkspaceStore();
  const currentDoc = documents.find((d) => d.id === activeDocId);

  const handleNodesChange = (nodes: CanvasNode[]) => {
    // Sync to Rust native SQLite storage in background
    if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
      const records = nodes.map((n) => ({
        id: n.id,
        node_type: n.type,
        title: n.text || n.type,
        content: n.text || "",
        x: n.x,
        y: n.y,
        width: n.width,
        height: n.height,
        z_index: n.zIndex,
        raw_json: JSON.stringify(n),
      }));

      import("@tauri-apps/api/core")
        .then(({ invoke }) => {
          invoke("save_canvas_nodes", {
            workspaceId: currentWorkspaceId,
            nodes: records,
          }).catch(console.error);
        })
        .catch(() => {});
    }
  };

  return (
    <main
      style={{
        flex: 1,
        height: "calc(100vh - 40px)",
        backgroundColor: "var(--bg-primary)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {currentMode === "edgeless" ? (
        <InfiniteCanvas onNodesChange={handleNodesChange} />
      ) : (
        <div
          style={{
            flex: 1,
            maxWidth: "800px",
            margin: "0 auto",
            width: "100%",
            padding: "48px 32px",
            overflowY: "auto",
          }}
        >
          <h1 style={{ fontSize: "32px", fontWeight: 800, marginBottom: "16px", color: "var(--text-primary)" }}>
            {currentDoc?.title || "Document"}
          </h1>
          <div style={{ height: "1px", backgroundColor: "var(--border-color)", marginBottom: "24px" }} />
          <p style={{ fontSize: "16px", lineHeight: "1.8", color: "var(--text-secondary)", marginBottom: "16px" }}>
            OmniGraph Next-Gen Architecture: Ultra-fast local-first document editing integrated with SQLite WAL & FTS5 full-text indexing.
          </p>
          <div
            style={{
              padding: "16px",
              backgroundColor: "rgba(255,255,255,0.04)",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              color: "#a1a1aa",
              fontSize: "14px",
              lineHeight: "1.6",
            }}
          >
            Press <strong>Ctrl + K</strong> (or <strong>Cmd + K</strong>) anywhere to trigger lightning-fast search powered by native Rust SQLite FTS5 engine.
          </div>
        </div>
      )}
    </main>
  );
};
