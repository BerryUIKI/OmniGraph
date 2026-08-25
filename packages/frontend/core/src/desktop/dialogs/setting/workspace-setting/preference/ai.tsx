import { Switch } from '@omnigraph/component';
import {
  SettingRow,
  SettingWrapper,
} from '@omnigraph/component/setting-components';
import { useAsyncCallback } from '@omnigraph/core/components/hooks/affine-async-hooks';
import { ServerService } from '@omnigraph/core/modules/cloud';
import { WorkspacePermissionService } from '@omnigraph/core/modules/permissions';
import { WorkspaceShareSettingService } from '@omnigraph/core/modules/share-setting';
import { useI18n } from '@omnigraph/i18n';
import { useLiveData, useService } from '@omnigraph/infra';

export const AiSetting = () => {
  const t = useI18n();
  const shareSetting = useService(WorkspaceShareSettingService).sharePreview;
  const serverService = useService(ServerService);
  const serverEnableAi = useLiveData(
    serverService.server.features$.map(f => f?.copilot)
  );
  const workspaceEnableAi = useLiveData(shareSetting.enableAi$);
  const loading = useLiveData(shareSetting.isLoading$);
  const permissionService = useService(WorkspacePermissionService);
  const isOwner = useLiveData(permissionService.permission.isOwner$);

  const toggleAi = useAsyncCallback(
    async (checked: boolean) => {
      await shareSetting.setEnableAi(checked);
    },
    [shareSetting]
  );

  if (!isOwner || !serverEnableAi) {
    return null;
  }

  return (
    <SettingWrapper
      title={t['com.affine.settings.workspace.affine-ai.title']()}
    >
      <SettingRow
        name={t['com.affine.settings.workspace.affine-ai.label']()}
        desc={t['com.affine.settings.workspace.affine-ai.description']()}
      >
        <Switch
          checked={!!workspaceEnableAi}
          onChange={toggleAi}
          disabled={loading}
        />
      </SettingRow>
    </SettingWrapper>
  );
};
