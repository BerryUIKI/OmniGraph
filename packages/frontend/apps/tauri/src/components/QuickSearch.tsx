import React, { useState, useEffect } from 'react';
import { useWorkspaceStore } from '../store/workspace-store';

interface SearchResult {
  node_id: string;
  title: string;
  snippet: string;
  node_type: string;
}

export const QuickSearch: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const { setActiveDoc } = useWorkspaceStore();

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      return;
    }

    if (query.trim().length > 0) {
      if (
        typeof window !== 'undefined' &&
        (window as any).__TAURI_INTERNALS__
      ) {
        import('@tauri-apps/api/core')
          .then(({ invoke }) => {
            invoke<SearchResult[]>('search_canvas_nodes', { query })
              .then(setResults)
              .catch(console.error);
          })
          .catch(() => {});
      } else {
        // Fallback local mock search
        setResults(
          [
            {
              node_id: 'welcome-card',
              title: 'OmniGraph Infinite Canvas',
              snippet: 'Option A Architecture: Native <b>Rust Core</b>...',
              node_type: 'rounded_rectangle',
            },
            {
              node_id: 'note-1',
              title: 'Local-First SQLite FTS5',
              snippet: 'Local-First <b>SQLite FTS5</b> Engine ready.',
              node_type: 'sticky_note',
            },
          ].filter(
            r =>
              r.title.toLowerCase().includes(query.toLowerCase()) ||
              r.snippet.toLowerCase().includes(query.toLowerCase())
          )
        );
      }
    } else {
      setResults([]);
    }
  }, [query, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingTop: '120px',
        zIndex: 999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '560px',
          backgroundColor: '#1c1c20',
          border: '1px solid #3f3f46',
          borderRadius: '12px',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '14px 18px',
            borderBottom: '1px solid #27272a',
          }}
        >
          <span
            style={{ fontSize: '16px', marginRight: '12px', color: '#a1a1aa' }}
          >
            🔍
          </span>
          <input
            autoFocus
            type="text"
            placeholder="Search canvas nodes, cards & documents (FTS5 powered)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#f4f4f6',
              fontSize: '15px',
            }}
          />
          <span
            style={{
              fontSize: '11px',
              color: '#71717a',
              backgroundColor: '#27272a',
              padding: '2px 6px',
              borderRadius: '4px',
            }}
          >
            ESC
          </span>
        </div>

        <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px' }}>
          {results.length === 0 ? (
            <div
              style={{
                padding: '24px',
                textAlign: 'center',
                color: '#71717a',
                fontSize: '13px',
              }}
            >
              {query
                ? 'No matching nodes found'
                : 'Type keywords to search with native SQLite FTS5...'}
            </div>
          ) : (
            results.map(r => (
              <div
                key={r.node_id}
                onClick={() => {
                  setActiveDoc('doc-1');
                  onClose();
                }}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  backgroundColor: 'transparent',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={e =>
                  (e.currentTarget.style.backgroundColor =
                    'rgba(255, 255, 255, 0.06)')
                }
                onMouseLeave={e =>
                  (e.currentTarget.style.backgroundColor = 'transparent')
                }
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#60a5fa',
                    }}
                  >
                    {r.title}
                  </span>
                  <span style={{ fontSize: '11px', color: '#a1a1aa' }}>
                    {r.node_type}
                  </span>
                </div>
                <div
                  style={{ fontSize: '12px', color: '#a1a1aa', opacity: 0.8 }}
                  dangerouslySetInnerHTML={{ __html: r.snippet }}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
