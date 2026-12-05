import './lib/env.mjs';
import { defineConfig } from 'astro/config';
import { siteUrl } from './moteur/lib/manifest.mjs';
import controleHtml from './lib/controle_html.mjs';
import finition from './lib/finition.mjs';

export default defineConfig({
  site: siteUrl(),
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [finition(), controleHtml()],
});
