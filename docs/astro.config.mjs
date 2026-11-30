import starlight from '@astrojs/starlight'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'astro/config'

// The name and the description come from the package: src/site.json is written by scripts/generate.mjs.
const site = JSON.parse(readFileSync(new URL('./src/site.json', import.meta.url), 'utf8'))

// Where the site is served ("/" on a domain, "/js-dev-tools/" on GitHub Pages), and the folder of this version in it
// ("" for the latest, "1.2.3/" for a release, "next/" for main).
const siteRoot = process.env.DOCS_SITE_ROOT ?? '/'
const folder = process.env.DOCS_FOLDER ?? ''

export default defineConfig({
  site: process.env.DOCS_SITE_URL ?? 'https://stanislas-poisson.github.io',
  base: `${siteRoot}${folder}`,
  outDir: process.env.DOCS_OUT ?? './dist',
  vite: {
    define: {
      'import.meta.env.PUBLIC_DOCS_VERSION': JSON.stringify(process.env.DOCS_VERSION ?? site.version),
      'import.meta.env.PUBLIC_DOCS_ROOT': JSON.stringify(siteRoot),
      'import.meta.env.PUBLIC_DOCS_FOLDER': JSON.stringify(folder),
    },
  },
  integrations: [
    starlight({
      title: site.title,
      description: site.description,
      logo: { src: './src/assets/icon.svg', alt: site.title },
      favicon: '/favicon.svg',
      components: { ThemeSelect: './src/components/VersionSelect.astro' },
      customCss: ['./src/styles/custom.css'],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Stanislas-Poisson/js-dev-tools' }],
      sidebar: [{ label: 'Tools', items: [{ autogenerate: { directory: 'tools' } }] }],
    }),
  ],
})
