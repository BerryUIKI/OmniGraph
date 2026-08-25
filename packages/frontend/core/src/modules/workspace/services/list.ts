import { Service } from '@omnigraph/infra';

import { WorkspaceList } from '../entities/list';

export class WorkspaceListService extends Service {
  list = this.framework.createEntity(WorkspaceList);
}
