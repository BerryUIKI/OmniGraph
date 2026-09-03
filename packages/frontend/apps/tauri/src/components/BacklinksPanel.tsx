import React from 'react';
import { BacklinkInfo } from '../core/wikilinks';
import { useWorkspaceStore } from '../store/workspace-store';

interface BacklinksPanelProps {
  backlinks: BacklinkInfo[];
}

export const BacklinksPanel: React.FC<BacklinksPanelProps> = ({
  backlinks,
}) => {
  const { setActiveDoc } = useWorkspaceStore();

  if (backlinks.length === 0) {
    return (
      <div
        style={{
          marginTop: '32px',
          padding: '16px',
          borderRadius: '8px',
          border: '1px dashed #3f3f46',
          color: '#71717a',
          fontSize: '13px',
        }}
      >
        No incoming backlinks yet. Use <code>[[Document Title]]</code> in other
        documents or canvas cards to create connections.
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: '40px',
        borderTop: '1px solid #27272a',
        paddingTop: '20px',
      }}
    >
      <h3
        style={{
          fontSize: '14px',
          fontWeight: 700,
          color: '#a1a1aa',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '12px',
        }}
      >
        Incoming Backlinks ({backlinks.length})
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {backlinks.map((b, idx) => (
          <div
            key={idx}
            onClick={() => setActiveDoc(b.sourceId)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid #3f3f46',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
              e.currentTarget.style.borderColor = '#3b82f6';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor =
                'rgba(255, 255, 255, 0.03)';
              e.currentTarget.style.borderColor = '#3f3f46';
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginBottom: '4px',
              }}
            >
              <span style={{ fontSize: '13px' }}>📄</span>
              <span
                style={{ fontSize: '13px', fontWeight: 600, color: '#60a5fa' }}
              >
                {b.sourceTitle}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#a1a1aa' }}>
              {b.contextSnippet}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
