import React from "react";
import { useWorkspaceStore } from "../store/workspace-store";

export const WorkspaceView: React.FC = () => {
  const { activeDocId, documents, currentMode } = useWorkspaceStore();
  const currentDoc = documents.find((d) => d.id === activeDocId);

  return (
    <main
      style={{
        flex: 1,
        height: "calc(100vh - 40px)",
        backgroundColor: "var(--bg-primary)",
        position: "relative",
        overflow: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {currentMode === "edgeless" ? (
        <div
          style={{
            flex: 1,
            position: "relative",
            background: "radial-gradient(circle, #27272a 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "24px 32px",
              backgroundColor: "rgba(26, 26, 30, 0.85)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              backdropFilter: "blur(12px)",
              maxWidth: "600px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}
          >
            <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px", color: "#60a5fa" }}>
              {currentDoc?.title || "Infinite Canvas"}
            </h2>
            <p style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--text-secondary)", marginBottom: "16px" }}>
              OmniGraph Option A Architecture: Native Rust Core via Tauri 2.0 with sub-millisecond local-first response, minimal memory consumption (~35MB RAM), and instant canvas rendering.
            </p>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ padding: "4px 8px", borderRadius: "4px", backgroundColor: "#27272a", fontSize: "12px", color: "#a1a1aa" }}>
                Zero Electron Overhead
              </span>
              <span style={{ padding: "4px 8px", borderRadius: "4px", backgroundColor: "#27272a", fontSize: "12px", color: "#a1a1aa" }}>
                Rust IPC Storage
              </span>
              <span style={{ padding: "4px 8px", borderRadius: "4px", backgroundColor: "#27272a", fontSize: "12px", color: "#a1a1aa" }}>
                Local-First CRDT
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            maxWidth: "800px",
            margin: "0 auto",
            width: "100%",
            padding: "48px 32px",
          }}
        >
          <h1 style={{ fontSize: "32px", fontWeight: 800, marginBottom: "16px", color: "var(--text-primary)" }}>
            {currentDoc?.title || "Document"}
          </h1>
          <div style={{ height: "1px", backgroundColor: "var(--border-color)", marginBottom: "24px" }} />
          <p style={{ fontSize: "16px", lineHeight: "1.8", color: "var(--text-secondary)" }}>
            This document view runs directly in React 19 without WebComponent wrapping layers. State changes sync instantaneously with the native Rust storage engine.
          </p>
        </div>
      )}
    </main>
  );
};
