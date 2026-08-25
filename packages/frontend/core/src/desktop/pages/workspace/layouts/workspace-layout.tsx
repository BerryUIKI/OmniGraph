import { uniReactRoot } from '@omnigraph/component';
import { AiLoginRequiredModal } from '@omnigraph/core/components/affine/auth/ai-login-required';
import { useResponsiveSidebar } from '@omnigraph/core/components/hooks/use-responsive-siedebar';
import { SWRConfigProvider } from '@omnigraph/core/components/providers/swr-config-provider';
import { WorkspaceSideEffects } from '@omnigraph/core/components/providers/workspace-side-effects';
import { AIIsland } from '@omnigraph/core/desktop/components/ai-island';
import { AppContainer } from '@omnigraph/core/desktop/components/app-container';
import { DocumentTitle } from '@omnigraph/core/desktop/components/document-title';
import { WorkspaceDialogs } from '@omnigraph/core/desktop/dialogs';
import { PeekViewManagerModal } from '@omnigraph/core/modules/peek-view';
import { QuotaCheck } from '@omnigraph/core/modules/quota';
import { WorkbenchService } from '@omnigraph/core/modules/workbench';
import { WorkspaceService } from '@omnigraph/core/modules/workspace';
import { LiveData, useLiveData, useService } from '@omnigraph/infra';
import type { PropsWithChildren } from 'react';

export const WorkspaceLayout = function WorkspaceLayout({
  children,
}: PropsWithChildren) {
  const currentWorkspace = useService(WorkspaceService).workspace;
  return (
    <SWRConfigProvider>
      <WorkspaceDialogs />

      {/* ---- some side-effect components ---- */}
      {currentWorkspace?.flavour !== 'local' ? (
        <QuotaCheck workspaceMeta={currentWorkspace.meta} />
      ) : null}
      <AiLoginRequiredModal />
      <WorkspaceSideEffects />
      <PeekViewManagerModal />
      <DocumentTitle />

      <WorkspaceLayoutInner>{children}</WorkspaceLayoutInner>
      {/* should show after workspace loaded */}
      {/* FIXME: wait for better ai, <WorkspaceAIOnboarding /> */}
      <AIIsland />
      <uniReactRoot.Root />
    </SWRConfigProvider>
  );
};

/**
 * Wraps the workspace layout main router view
 */
const WorkspaceLayoutUIContainer = ({ children }: PropsWithChildren) => {
  const workbench = useService(WorkbenchService).workbench;
  const currentPath = useLiveData(
    LiveData.computed(get => {
      return get(workbench.basename$) + get(workbench.location$).pathname;
    })
  );
  useResponsiveSidebar();

  return (
    <AppContainer data-current-path={currentPath}>{children}</AppContainer>
  );
};
const WorkspaceLayoutInner = ({ children }: PropsWithChildren) => {
  return <WorkspaceLayoutUIContainer>{children}</WorkspaceLayoutUIContainer>;
};
