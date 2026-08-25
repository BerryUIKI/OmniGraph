import type { NativeImportSessionHandlers } from '@omnigraph/electron-api';

export type {
  NativeImportBrowserSource,
  NativeImportFormat,
  NativeImportSessionHandlers,
} from '@omnigraph/electron-api';

let nativeImportSessionHandlers: NativeImportSessionHandlers | null = null;

export function registerNativeImportSessionHandlers(
  handlers: NativeImportSessionHandlers | null
) {
  nativeImportSessionHandlers = handlers;
}

export function getNativeImportSessionHandlers() {
  return nativeImportSessionHandlers;
}
