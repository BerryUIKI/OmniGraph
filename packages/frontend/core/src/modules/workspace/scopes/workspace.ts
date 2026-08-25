import type { WorkerInitOptions } from '@omnigraph/nbstore/worker/client';
import { Scope } from '@omnigraph/infra';

import type { WorkspaceOpenOptions } from '../open-options';

export class WorkspaceScope extends Scope<{
  openOptions: WorkspaceOpenOptions;
  engineWorkerInitOptions: WorkerInitOptions;
}> {}
