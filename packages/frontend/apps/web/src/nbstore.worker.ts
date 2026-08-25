import '@omnigraph/core/bootstrap/browser';

import { broadcastChannelStorages } from '@omnigraph/nbstore/broadcast-channel';
import { cloudStorages } from '@omnigraph/nbstore/cloud';
import { idbStorages } from '@omnigraph/nbstore/idb';
import { idbV1Storages } from '@omnigraph/nbstore/idb/v1';
import {
  StoreManagerConsumer,
  type WorkerManagerOps,
} from '@omnigraph/nbstore/worker/consumer';
import { type MessageCommunicapable, OpConsumer } from '@omnigraph/infra/op';

const consumer = new StoreManagerConsumer([
  ...idbStorages,
  ...idbV1Storages,
  ...broadcastChannelStorages,
  ...cloudStorages,
]);

if ('onconnect' in globalThis) {
  // if in shared worker

  (globalThis as any).onconnect = (event: MessageEvent) => {
    const port = event.ports[0];
    consumer.bindConsumer(new OpConsumer<WorkerManagerOps>(port));
  };
} else {
  // if in worker
  consumer.bindConsumer(
    new OpConsumer<WorkerManagerOps>(globalThis as MessageCommunicapable)
  );
}
