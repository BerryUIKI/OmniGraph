import { CollectionService } from '@omnigraph/core/modules/collection';
import { DocsService } from '@omnigraph/core/modules/doc';
import { DocsSearchService } from '@omnigraph/core/modules/docs-search';
import { FavoriteService } from '@omnigraph/core/modules/favorite';
import { GlobalContextService } from '@omnigraph/core/modules/global-context';
import { OrganizeService } from '@omnigraph/core/modules/organize';
import { GuardService } from '@omnigraph/core/modules/permissions';
import { TagService } from '@omnigraph/core/modules/tag';
import {
  WorkspaceScope,
  WorkspaceService,
} from '@omnigraph/core/modules/workspace';
import type { Framework } from '@omnigraph/infra';

import { MobileShellDataProjection } from './shell-data-projection';

export * from './navigation-projection';
export * from './shell-data-projection';

export function configureMobileNavigationProjection(framework: Framework) {
  framework
    .scope(WorkspaceScope)
    .service(MobileShellDataProjection, [
      DocsService,
      DocsSearchService,
      FavoriteService,
      GlobalContextService,
      GuardService,
      WorkspaceService,
      CollectionService,
      OrganizeService,
      TagService,
    ]);
}
