import React, { useEffect } from "react";
import { TitleBar } from "./components/TitleBar";
import { Sidebar } from "./components/Sidebar";
import { WorkspaceView } from "./components/WorkspaceView";
import { useWorkspaceStore } from "./store/workspace-store";

export const App: React.FC = () => {
  const { setSystemInfo } = useWorkspaceStore();

  useEffect(() => {
    // Attempt Tauri IPC invoke if running in Tauri desktop runtime
    if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
      import("@tauri-apps/api/core")
        .then(({ invoke }) => {
          invoke("get_system_info")
            .then((info) => setSystemInfo(info))
            .catch(console.error);
        })
        .catch(() => {});
    } else {
      // Browser fallback
      setSystemInfo({
        app_name: "OmniGraph",
        version: "0.27.0",
        os_name: "web",
        arch: "wasm",
      });
    }
  }, [setSystemInfo]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw" }}>
      <TitleBar />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar />
        <WorkspaceView />
      </div>
    </div>
  );
};
