import '@omnigraph/core/bootstrap/electron';
import '@omnigraph/core/bootstrap/cleanup';
import '@omnigraph/component/theme';
import './global.css';
import './native-import';

import { apis } from '@omnigraph/electron-api';
import { bindNativeDBApis } from '@omnigraph/nbstore/sqlite';
import { bindNativeDBV1Apis } from '@omnigraph/nbstore/sqlite/v1';

// oxlint-disable-next-line no-non-null-assertion
bindNativeDBApis(apis!.nbstore);
// oxlint-disable-next-line no-non-null-assertion
bindNativeDBV1Apis(apis!.db);
