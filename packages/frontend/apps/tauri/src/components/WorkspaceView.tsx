import React, { useEffect, useState } from 'react';
import { useWorkspaceStore } from '../store/workspace-store';
import { InfiniteCanvas, CanvasNode } from '@omnigraph/canvas';
import { GlobalGraphView } from './GlobalGraphView';
import { BacklinksPanel } from './BacklinksPanel';
import { WikilinkEngine } from '../core/wikilinks';

export const WorkspaceView: React.FC = () => {
  const {
    activeDocId,
    documents,
    currentMode,
    currentWorkspaceId,
    graphLinks,
    updateDocContent,
    setGraphLinks,
  } = useWorkspaceStore();
  const currentDoc = documents.find(d => d.id === activeDocId);
  const [loadedNodes, setLoadedNodes] = useState<CanvasNode[] | undefined>(
    undefined
  );

  // Auto-hydrate from SQLite database
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      import('@tauri-apps/api/core')
        .then(({ invoke }) => {
          invoke<any[]>('load_canvas_nodes', {
            workspaceId: currentWorkspaceId,
          })
            .then(records => {
              if (records && records.length > 0) {
                const parsedNodes: CanvasNode[] = records.map(r => {
                  try {
                    return JSON.parse(r.raw_json);
                  } catch {
                    return {
                      id: r.id,
                      type: r.node_type as any,
                      x: r.x,
                      y: r.y,
                      width: r.width,
                      height: r.height,
                      text: r.title,
                      zIndex: r.z_index,
                    };
                  }
                });
                setLoadedNodes(parsedNodes);
              }
            })
            .catch(console.error);
        })
        .catch(() => {});
    }
  }, [currentWorkspaceId]);

  const handleNodesChange = (nodes: CanvasNode[]) => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      const records = nodes.map(n => ({
        id: n.id,
        node_type: n.type,
        title: n.text || n.type,
        content: n.text || '',
        x: n.x,
        y: n.y,
        width: n.width,
        height: n.height,
        z_index: n.zIndex,
        raw_json: JSON.stringify(n),
      }));

      import('@tauri-apps/api/core')
        .then(({ invoke }) => {
          invoke('save_canvas_nodes', {
            workspaceId: currentWorkspaceId,
            nodes: records,
          }).catch(console.error);
        })
        .catch(() => {});
    }
  };

  const handleDocumentTextChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const newContent = e.target.value;
    if (currentDoc) {
      updateDocContent(currentDoc.id, newContent);

      // Extract wikilinks and update graph links
      const extracted = WikilinkEngine.extractLinks(
        currentDoc.id,
        newContent,
        documents
      );
      const otherLinks = graphLinks.filter(l => l.sourceId !== currentDoc.id);
      setGraphLinks([...otherLinks, ...extracted]);
    }
  };

  const backlinks = currentDoc
    ? WikilinkEngine.getBacklinksForDoc(currentDoc.id, graphLinks, documents)
    : [];

  return (
    <main
      style={{
        flex: 1,
        height: 'calc(100vh - 40px)',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {currentMode === 'graph' ? (
        <GlobalGraphView />
      ) : currentMode === 'edgeless' ? (
        <InfiniteCanvas
          initialNodes={loadedNodes}
          onNodesChange={handleNodesChange}
        />
      ) : (
        <div
          style={{
            flex: 1,
            maxWidth: '840px',
            margin: '0 auto',
            width: '100%',
            padding: '48px 32px',
            overflowY: 'auto',
          }}
        >
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 800,
              marginBottom: '16px',
              color: 'var(--text-primary)',
            }}
          >
            {currentDoc?.title || 'Document'}
          </h1>
          <div
            style={{
              height: '1px',
              backgroundColor: 'var(--border-color)',
              marginBottom: '24px',
            }}
          />

          <textarea
            value={currentDoc?.content || ''}
            onChange={handleDocumentTextChange}
            placeholder="Write markdown here... Use [[Document Title]] to link other nodes."
            style={{
              width: '100%',
              minHeight: '280px',
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#f4f4f6',
              fontSize: '15px',
              lineHeight: '1.7',
              fontFamily:
                "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              resize: 'vertical',
            }}
          />

          <BacklinksPanel backlinks={backlinks} />
        </div>
      )}
    </main>
  );
};
