import { DesktopApiService } from '@omnigraph/core/modules/desktop-api';
import {
  CacheStorage,
  GlobalCache,
  GlobalState,
} from '@omnigraph/core/modules/storage';
import {
  ElectronGlobalCache,
  ElectronGlobalState,
} from '@omnigraph/core/modules/storage/impls/electron';
import { IDBGlobalState } from '@omnigraph/core/modules/storage/impls/storage';
import type { Framework } from '@omnigraph/infra';

export function configureElectronStateStorageImpls(framework: Framework) {
  framework.impl(GlobalCache, ElectronGlobalCache, [DesktopApiService]);
  framework.impl(GlobalState, ElectronGlobalState, [DesktopApiService]);
  framework.impl(CacheStorage, IDBGlobalState);
}
