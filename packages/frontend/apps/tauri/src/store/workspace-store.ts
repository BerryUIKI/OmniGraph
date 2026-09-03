import { create } from 'zustand';
import { GraphLink } from '../core/wikilinks';

export interface DocumentItem {
  id: string;
  title: string;
  content?: string;
  updatedAt: number;
  mode: 'doc' | 'edgeless';
}

export type ViewMode = 'doc' | 'edgeless' | 'graph';

export interface WorkspaceState {
  currentWorkspaceId: string;
  workspaceName: string;
  activeDocId: string;
  documents: DocumentItem[];
  currentMode: ViewMode;
  graphLinks: GraphLink[];
  systemInfo: {
    app_name: string;
    version: string;
    os_name: string;
    arch: string;
  } | null;
  setWorkspaceName: (name: string) => void;
  setActiveDoc: (id: string) => void;
  setMode: (mode: ViewMode) => void;
  createDocument: (title: string, mode?: 'doc' | 'edgeless') => void;
  updateDocContent: (id: string, content: string) => void;
  setGraphLinks: (links: GraphLink[]) => void;
  setSystemInfo: (info: any) => void;
}

export const useWorkspaceStore = create<WorkspaceState>(set => ({
  currentWorkspaceId: 'default-workspace',
  workspaceName: 'OmniGraph Workspace',
  activeDocId: 'doc-1',
  currentMode: 'edgeless',
  systemInfo: null,
  graphLinks: [
    { sourceId: 'doc-1', targetId: 'doc-2', linkType: 'wikilink' },
    { sourceId: 'doc-2', targetId: 'doc-3', linkType: 'wikilink' },
    { sourceId: 'doc-3', targetId: 'doc-1', linkType: 'wikilink' },
  ],
  documents: [
    {
      id: 'doc-1',
      title: 'OmniGraph Architecture (Tauri 2.0 Core)',
      content:
        'Welcome to OmniGraph. This workspace connects to [[Architecture & System Roadmap]] and [[Local-First Rust CRDT Engine]].',
      updatedAt: Date.now(),
      mode: 'edgeless',
    },
    {
      id: 'doc-2',
      title: 'Architecture & System Roadmap',
      content:
        'Phase 2 establishes bidirectional wikilinks linking back to [[OmniGraph Architecture (Tauri 2.0 Core)]].',
      updatedAt: Date.now() - 3600000,
      mode: 'doc',
    },
    {
      id: 'doc-3',
      title: 'Local-First Rust CRDT Engine',
      content:
        'Embedded SQLite WAL with FTS5 virtual tables providing sub-millisecond search across [[OmniGraph Architecture (Tauri 2.0 Core)]].',
      updatedAt: Date.now() - 7200000,
      mode: 'doc',
    },
  ],
  setWorkspaceName: name => set({ workspaceName: name }),
  setActiveDoc: id =>
    set(state => {
      const doc = state.documents.find(d => d.id === id);
      return {
        activeDocId: id,
        currentMode:
          state.currentMode === 'graph'
            ? doc
              ? doc.mode
              : 'doc'
            : doc
              ? doc.mode
              : state.currentMode,
      };
    }),
  setMode: mode => set({ currentMode: mode }),
  createDocument: (title, mode = 'edgeless') =>
    set(state => {
      const newDoc: DocumentItem = {
        id: 'doc-' + (state.documents.length + 1),
        title: title || 'Untitled Document',
        content: '',
        updatedAt: Date.now(),
        mode,
      };
      return {
        documents: [newDoc, ...state.documents],
        activeDocId: newDoc.id,
        currentMode: mode,
      };
    }),
  updateDocContent: (id, content) =>
    set(state => ({
      documents: state.documents.map(d =>
        d.id === id ? { ...d, content } : d
      ),
    })),
  setGraphLinks: links => set({ graphLinks: links }),
  setSystemInfo: info => set({ systemInfo: info }),
}));
