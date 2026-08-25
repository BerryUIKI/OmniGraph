import { Service } from '@omnigraph/infra';

import { WorkspaceShareSetting } from '../entities/share-setting';

export class WorkspaceShareSettingService extends Service {
  sharePreview = this.framework.createEntity(WorkspaceShareSetting);
}
