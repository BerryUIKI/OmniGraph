import { MenuItem, notify } from '@omnigraph/component';
import type { NodeOperation } from '@omnigraph/core/desktop/components/navigation-panel';
import {
  type Collection,
  CollectionService,
} from '@omnigraph/core/modules/collection';
import { WorkspaceDialogService } from '@omnigraph/core/modules/dialogs';
import { GlobalContextService } from '@omnigraph/core/modules/global-context';
import { NavigationPanelService } from '@omnigraph/core/modules/navigation-panel';
import { ShareDocsListService } from '@omnigraph/core/modules/share-doc';
import { useI18n } from '@omnigraph/i18n';
import track from '@omnigraph/track';
import { FilterMinusIcon, ViewLayersIcon } from '@blocksuite/icons/rc';
import { useLiveData, useService, useServices } from '@omnigraph/infra';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { AddItemPlaceholder } from '../../layouts/add-item-placeholder';
import { NavigationPanelTreeNode } from '../../tree/node';
import { NavigationPanelDocNode } from '../doc';
import {
  NavigationPanelCollectionNodeMenu,
  useNavigationPanelCollectionAddDoc,
} from './operations';

const CollectionIcon = () => <ViewLayersIcon />;

export const NavigationPanelCollectionNode = ({
  collectionId,
  operations: additionalOperations,
  parentPath,
}: {
  collectionId: string;
  operations?: NodeOperation[];
  parentPath: string[];
}) => {
  const t = useI18n();
  const { globalContextService, collectionService, workspaceDialogService } =
    useServices({
      GlobalContextService,
      CollectionService,
      WorkspaceDialogService,
    });
  const navigationPanelService = useService(NavigationPanelService);
  const active =
    useLiveData(globalContextService.globalContext.collectionId.$) ===
    collectionId;
  const path = useMemo(
    () => [...parentPath, `collection-${collectionId}`],
    [parentPath, collectionId]
  );
  const collapsed = useLiveData(navigationPanelService.collapsed$(path));
  const setCollapsed = useCallback(
    (value: boolean) => {
      navigationPanelService.setCollapsed(path, value);
    },
    [navigationPanelService, path]
  );

  const collection = useLiveData(collectionService.collection$(collectionId));
  const name = useLiveData(collection?.name$);

  const handleOpenCollapsed = useCallback(() => {
    setCollapsed(false);
  }, [setCollapsed]);

  const handleEditCollection = useCallback(() => {
    if (!collection) {
      return;
    }
    workspaceDialogService.open('collection-editor', {
      collectionId: collection.id,
    });
  }, [collection, workspaceDialogService]);

  const handleAddDocToCollection = useNavigationPanelCollectionAddDoc(
    collectionId,
    handleOpenCollapsed
  );
  const menuTarget = useMemo(
    () => (
      <NavigationPanelCollectionNodeMenu
        collectionId={collectionId}
        handleAddDocToCollection={handleAddDocToCollection}
        onOpenEdit={handleEditCollection}
        additionalOperations={additionalOperations}
      />
    ),
    [
      additionalOperations,
      collectionId,
      handleAddDocToCollection,
      handleEditCollection,
    ]
  );

  if (!collection) {
    return null;
  }

  return (
    <NavigationPanelTreeNode
      icon={CollectionIcon}
      name={name || t['Untitled']()}
      collapsed={collapsed}
      setCollapsed={setCollapsed}
      to={`/collection/${collection.id}`}
      active={active}
      menuTarget={menuTarget}
      data-testid={`navigation-panel-collection-${collectionId}`}
    >
      <NavigationPanelCollectionNodeChildren
        collection={collection}
        onAddDoc={handleAddDocToCollection}
        path={path}
      />
    </NavigationPanelTreeNode>
  );
};

const NavigationPanelCollectionNodeChildren = ({
  collection,
  onAddDoc,
  path,
}: {
  collection: Collection;
  onAddDoc?: () => void;
  path: string[];
}) => {
  const t = useI18n();
  const { shareDocsListService, collectionService } = useServices({
    ShareDocsListService,
    CollectionService,
  });

  useEffect(() => {
    // TODO(@eyhn): loading & error UI
    shareDocsListService.shareDocs?.revalidate();
  }, [shareDocsListService]);

  const allowList = useLiveData(collection.allowList$);

  const handleRemoveFromAllowList = useCallback(
    (id: string) => {
      track.$.navigationPanel.collections.removeOrganizeItem({ type: 'doc' });
      collectionService.removeDocFromCollection(collection.id, id);
      notify.success({
        message: t['com.affine.collection.removePage.success'](),
      });
    },
    [collection.id, collectionService, t]
  );

  const [filteredDocIds, setFilteredDocIds] = useState<string[]>([]);

  useEffect(() => {
    const subscription = collection.watch().subscribe(docIds => {
      setFilteredDocIds(docIds);
    });

    return () => subscription.unsubscribe();
  }, [collection]);

  return (
    <>
      {filteredDocIds.map(docId => (
        <NavigationPanelDocNode
          key={docId}
          docId={docId}
          parentPath={path}
          operations={
            allowList
              ? [
                  {
                    index: 99,
                    view: (
                      <MenuItem
                        prefixIcon={<FilterMinusIcon />}
                        onClick={() => handleRemoveFromAllowList(docId)}
                      >
                        {t['Remove special filter']()}
                      </MenuItem>
                    ),
                  },
                ]
              : []
          }
        />
      ))}
      <AddItemPlaceholder label={t['New Page']()} onClick={onAddDoc} />
    </>
  );
};
