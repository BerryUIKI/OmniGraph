import { useAppSettingHelper } from '@omnigraph/core/components/hooks/affine/use-app-setting-helper';
import { WindowsAppControls } from '@omnigraph/core/components/pure/header/windows-app-controls';
import { ThemeProvider } from '@omnigraph/core/components/theme-provider';
import { configureElectronStateStorageImpls } from '@omnigraph/core/desktop/storage';
import { configureAppSidebarModule } from '@omnigraph/core/modules/app-sidebar';
import { ShellAppSidebarFallback } from '@omnigraph/core/modules/app-sidebar/views';
import {
  AppTabsHeader,
  configureAppTabsHeaderModule,
} from '@omnigraph/core/modules/app-tabs-header';
import { configureDesktopApiModule } from '@omnigraph/core/modules/desktop-api';
import { configureI18nModule, I18nProvider } from '@omnigraph/core/modules/i18n';
import { configureStorageModule } from '@omnigraph/core/modules/storage';
import { configureAppThemeModule } from '@omnigraph/core/modules/theme';
import { Framework, FrameworkRoot } from '@omnigraph/infra';

import * as styles from './app.css';

const framework = new Framework();
configureStorageModule(framework);
configureElectronStateStorageImpls(framework);
configureAppTabsHeaderModule(framework);
configureAppSidebarModule(framework);
configureI18nModule(framework);
configureDesktopApiModule(framework);
configureAppThemeModule(framework);
const frameworkProvider = framework.provider();

export function App() {
  const { appSettings } = useAppSettingHelper();
  const translucent =
    BUILD_CONFIG.isElectron &&
    environment.isMacOs &&
    appSettings.enableBlurBackground;

  return (
    <FrameworkRoot framework={frameworkProvider}>
      <ThemeProvider>
        <I18nProvider>
          <div className={styles.root} data-translucent={translucent}>
            <AppTabsHeader mode="shell" className={styles.appTabsHeader} />
            <div className={styles.body}>
              <ShellAppSidebarFallback />
            </div>
            {environment.isWindows && (
              <div style={{ position: 'fixed', right: 0, top: 0, zIndex: 5 }}>
                <WindowsAppControls />
              </div>
            )}
          </div>
        </I18nProvider>
      </ThemeProvider>
    </FrameworkRoot>
  );
}
