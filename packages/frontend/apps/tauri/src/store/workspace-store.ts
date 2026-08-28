import { create } from "zustand";

export interface DocumentItem {
  id: string;
  title: string;
  updatedAt: number;
  mode: "doc" | "edgeless";
}

export interface WorkspaceState {
  currentWorkspaceId: string;
  workspaceName: string;
  activeDocId: string;
  documents: DocumentItem[];
  currentMode: "doc" | "edgeless";
  systemInfo: { app_name: string; version: string; os_name: string; arch: string } | null;
  setWorkspaceName: (name: string) => void;
  setActiveDoc: (id: string) => void;
  setMode: (mode: "doc" | "edgeless") => void;
  createDocument: (title: string, mode?: "doc" | "edgeless") => void;
  setSystemInfo: (info: any) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentWorkspaceId: "default-workspace",
  workspaceName: "OmniGraph Workspace",
  activeDocId: "doc-1",
  currentMode: "edgeless",
  systemInfo: null,
  documents: [
    {
      id: "doc-1",
      title: "Welcome to OmniGraph (Tauri Core)",
      updatedAt: Date.now(),
      mode: "edgeless",
    },
    {
      id: "doc-2",
      title: "Architecture & System Roadmap",
      updatedAt: Date.now() - 3600000,
      mode: "doc",
    },
  ],
  setWorkspaceName: (name) => set({ workspaceName: name }),
  setActiveDoc: (id) => set((state) => {
    const doc = state.documents.find((d) => d.id === id);
    return {
      activeDocId: id,
      currentMode: doc ? doc.mode : state.currentMode,
    };
  }),
  setMode: (mode) => set({ currentMode: mode }),
  createDocument: (title, mode = "edgeless") =>
    set((state) => {
      const newDoc: DocumentItem = {
        id: "doc-" + (state.documents.length + 1),
        title: title || "Untitled Document",
        updatedAt: Date.now(),
        mode,
      };
      return {
        documents: [newDoc, ...state.documents],
        activeDocId: newDoc.id,
        currentMode: mode,
      };
    }),
  setSystemInfo: (info) => set({ systemInfo: info }),
}));
