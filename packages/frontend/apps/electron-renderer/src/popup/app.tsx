import { ThemeProvider } from '@omnigraph/core/components/theme-provider';
import { configureElectronStateStorageImpls } from '@omnigraph/core/desktop/storage';
import { configureDesktopApiModule } from '@omnigraph/core/modules/desktop-api';
import { configureI18nModule, I18nProvider } from '@omnigraph/core/modules/i18n';
import { configureStorageModule } from '@omnigraph/core/modules/storage';
import { configureEssentialThemeModule } from '@omnigraph/core/modules/theme';
import { appInfo } from '@omnigraph/electron-api';
import { Framework, FrameworkRoot } from '@omnigraph/infra';

import * as styles from './app.css';
import { Recording } from './recording';

const framework = new Framework();
configureI18nModule(framework);
configureEssentialThemeModule(framework);
configureStorageModule(framework);
configureElectronStateStorageImpls(framework);
configureDesktopApiModule(framework);
const frameworkProvider = framework.provider();

const mode = appInfo?.windowName as 'notification' | 'recording';

export function App() {
  return (
    <FrameworkRoot framework={frameworkProvider}>
      <ThemeProvider>
        <I18nProvider>
          <div className={styles.root} data-is-windows={environment.isWindows}>
            {mode === 'recording' && <Recording />}
          </div>
        </I18nProvider>
      </ThemeProvider>
    </FrameworkRoot>
  );
}
