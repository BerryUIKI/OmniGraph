import React from 'react';
import { useWorkspaceStore } from '../store/workspace-store';

export const Sidebar: React.FC = () => {
  const { documents, activeDocId, setActiveDoc, createDocument } =
    useWorkspaceStore();

  return (
    <aside
      style={{
        width: '260px',
        height: 'calc(100vh - 40px)',
        backgroundColor: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 12px',
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Documents & Graphs
          </span>
          <button
            onClick={() => createDocument('New Infinite Graph', 'edgeless')}
            style={{
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              backgroundColor: 'var(--accent-primary)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            + New
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {documents.map(doc => {
            const isActive = doc.id === activeDocId;
            return (
              <div
                key={doc.id}
                onClick={() => setActiveDoc(doc.id)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: isActive
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'transparent',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  transition: 'background 0.15s ease',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <span>{doc.mode === 'edgeless' ? '🎨' : '📄'}</span>
                  <span
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {doc.title}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    color: 'var(--text-secondary)',
                    opacity: 0.6,
                  }}
                >
                  {doc.mode}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '12px',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#10b981',
              display: 'inline-block',
            }}
          ></span>
          <span>Rust Native Core (Tauri 2.0)</span>
        </div>
      </div>
    </aside>
  );
};
