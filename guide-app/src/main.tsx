import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/fonts.css';
import './app.css';
import './playful.css';

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import jaJP from '@astryxdesign/core/locales/ja-JP.generated.js';
import {themes, defaultThemeSlug, themeModes} from './astryx-themes';
import {App} from './App';
import {startPlayful} from './lib/playful';

document.body.classList.add('notebook-paper');
startPlayful();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <InternationalizationProvider locale="ja-JP" messages={{'ja-JP': jaJP}}>
      <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'system'}>
        <App />
      </Theme>
    </InternationalizationProvider>
  </StrictMode>,
);
