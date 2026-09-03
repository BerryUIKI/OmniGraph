import React from 'react';
import { useWorkspaceStore } from '../store/workspace-store';

export const TitleBar: React.FC = () => {
  const { workspaceName, currentMode, setMode, systemInfo } =
    useWorkspaceStore();

  return (
    <div
      style={
        {
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)',
          WebkitAppRegion: 'drag',
        } as any
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: 'bold',
            color: '#fff',
          }}
        >
          O
        </div>
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          {workspaceName}
        </span>
        {systemInfo && (
          <span
            style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              opacity: 0.8,
            }}
          >
            (Tauri v{systemInfo.version} • {systemInfo.os_name}-
            {systemInfo.arch})
          </span>
        )}
      </div>

      <div
        style={
          {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            WebkitAppRegion: 'no-drag',
          } as any
        }
      >
        <button
          onClick={() => setMode('edgeless')}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            border: '1px solid',
            borderColor:
              currentMode === 'edgeless'
                ? 'var(--accent-primary)'
                : 'transparent',
            backgroundColor:
              currentMode === 'edgeless'
                ? 'rgba(59, 130, 246, 0.15)'
                : 'transparent',
            color:
              currentMode === 'edgeless' ? '#60a5fa' : 'var(--text-secondary)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          Infinite Canvas
        </button>
        <button
          onClick={() => setMode('doc')}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            border: '1px solid',
            borderColor:
              currentMode === 'doc' ? 'var(--accent-primary)' : 'transparent',
            backgroundColor:
              currentMode === 'doc'
                ? 'rgba(59, 130, 246, 0.15)'
                : 'transparent',
            color: currentMode === 'doc' ? '#60a5fa' : 'var(--text-secondary)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          Document Mode
        </button>
        <button
          onClick={() => setMode('graph')}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            border: '1px solid',
            borderColor:
              currentMode === 'graph' ? 'var(--accent-primary)' : 'transparent',
            backgroundColor:
              currentMode === 'graph'
                ? 'rgba(59, 130, 246, 0.15)'
                : 'transparent',
            color:
              currentMode === 'graph' ? '#a855f7' : 'var(--text-secondary)',
            cursor: 'pointer',
            fontWeight: 600,
            transition: 'all 0.15s ease',
          }}
        >
          🌐 Global Graph
        </button>
      </div>
    </div>
  );
};
