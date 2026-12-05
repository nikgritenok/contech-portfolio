import { defineConfig } from "astro/config";
import sitemap from '@astrojs/sitemap';

const site = process.env.SITE_URL ?? 'https://www.nikgretenok.online';
export default defineConfig({ base: '/', site, integrations: [sitemap()] });
