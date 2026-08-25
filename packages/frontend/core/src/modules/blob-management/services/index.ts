import { Service } from '@omnigraph/infra';

import { UnusedBlobs } from '../entity/unused-blobs';

export class BlobManagementService extends Service {
  constructor() {
    super();
  }

  unusedBlobs = this.framework.createEntity(UnusedBlobs);
}
