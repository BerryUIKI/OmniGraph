import React, { useEffect, useState } from 'react';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { WorkspaceView } from './components/WorkspaceView';
import { QuickSearch } from './components/QuickSearch';
import { useWorkspaceStore } from './store/workspace-store';

export const App: React.FC = () => {
  const { setSystemInfo } = useWorkspaceStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    // Handle Global Keyboard Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    // Attempt Tauri IPC invoke
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      import('@tauri-apps/api/core')
        .then(({ invoke }) => {
          invoke('get_system_info')
            .then(info => setSystemInfo(info))
            .catch(console.error);
        })
        .catch(() => {});
    } else {
      setSystemInfo({
        app_name: 'OmniGraph',
        version: '0.27.0',
        os_name: 'web',
        arch: 'wasm',
        storage_engine: 'SQLite WAL + FTS5 (Rust Native Core)',
      });
    }
  }, [setSystemInfo]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100vw',
      }}
    >
      <TitleBar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <WorkspaceView />
      </div>
      <QuickSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
  );
};
