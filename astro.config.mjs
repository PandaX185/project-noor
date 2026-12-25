import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// The deploy workflow fills these in from the repository's Pages settings.
export default defineConfig({
  site: process.env.SITE_ORIGIN || 'http://localhost:4321',
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
