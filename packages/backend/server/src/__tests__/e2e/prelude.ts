import { getBuildConfig } from '@omnigraph-tools/utils/build-config';
import { Package } from '@omnigraph-tools/utils/workspace';

import { createApp } from './create-app';

globalThis.BUILD_CONFIG = getBuildConfig(new Package('@omnigraph/web'), {
  mode: 'development',
  channel: 'canary',
});
// @ts-expect-error testing
globalThis.app = await createApp();
