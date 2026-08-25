import { DesktopApiService } from '@omnigraph/core/modules/desktop-api';
import { NativeClipboardExtension } from '@blocksuite/affine/shared/services';
import type { FrameworkProvider } from '@omnigraph/infra';

export function patchForClipboardInElectron(framework: FrameworkProvider) {
  const desktopApi = framework.get(DesktopApiService);
  return NativeClipboardExtension({
    copyAsPNG: desktopApi.handler.clipboard.copyAsPNG,
  });
}
