import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { extract } from '../docs/scripts/extract.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dataDir = fileURLToPath(new URL('../docs/data', import.meta.url))

// The documentation is generated from the configuration of the package: these tests fail when the two drift apart.
describe('the documentation of the package', async () => {
  const { site, rows, orphans, pages } = await extract(root, { dataDir })

  it('is named as the banner of the package names it', () => {
    expect(site.title).toBe('JS Dev Tools')
    expect(site.package).toBe('@stanislas-poisson/js-dev-tools')
  })

  it('says who made the package and where it lives, without the email of the author', () => {
    expect(site.repository).toBe(
      'https://github.com/Stanislas-Poisson/js-dev-tools',
    )
    expect(site.npm).toBe(
      'https://www.npmjs.com/package/@stanislas-poisson/js-dev-tools',
    )
    expect(site.author).toEqual({
      name: 'Stanislas Poisson',
      url: 'https://stanislas-poisson.fr',
    })
    expect(site.license).toBe('MIT')
    expect(JSON.stringify(site)).not.toContain('@the-white-rabbits')
    expect(pages.get('index.md')).toContain(
      '(https://github.com/Stanislas-Poisson/js-dev-tools/releases)',
    )
  })

  it('has a page for the home and one for each tool', () => {
    expect([...pages.keys()].sort()).toEqual(
      [
        'index.md',
        'tools/eslint.md',
        'tools/markdownlint.md',
        'tools/prettier.md',
        'tools/stylelint.md',
        'tools/tsconfig.md',
        'tools/vitest.md',
      ].sort(),
    )
  })

  it('has no reason for a setting that does not exist', () => {
    expect(orphans).toEqual([])
  })

  it('reads the settings of every tool from its configuration file', () => {
    for (const tool of [
      'eslint',
      'prettier',
      'stylelint',
      'vitest',
      'tsconfig',
      'markdownlint',
    ]) {
      expect(rows.some((row) => row.tool === tool)).toBe(true)
    }
  })

  it('explains every rule of ESLint that the package chooses', () => {
    const rules = rows.filter((row) => row.tool === 'eslint' && !row.compat)

    expect(
      rules.filter((row) => !row.description).map((row) => row.path),
    ).toEqual([])
  })

  it('puts the reason of a rule on the row that wins, not on the one of a preset', () => {
    const rule = rows.filter(
      (row) => row.key === 'eslint.vue/multi-word-component-names',
    )

    expect(rule.filter((row) => row.reason).map((row) => row.value)).toEqual([
      'off',
    ])
  })

  it('shows the plugins and the extended configs by name, never by path', () => {
    const text = [...pages.values()].join('\n')

    expect(text).toContain('prettier-plugin-organize-imports')
    expect(text).not.toContain(root)
    expect(text).not.toContain('/home/')
  })

  it('writes the table of the settings as HTML with no blank line, which Markdown would break', () => {
    for (const [name, text] of pages) {
      if (!name.startsWith('tools/')) {
        continue
      }
      const table = text.slice(
        text.indexOf('<div class="settings">'),
        text.indexOf('</div>'),
      )

      expect(table).not.toMatch(/\n\n/)
    }
  })

  it('opens every link to another site in a new tab, safely', () => {
    for (const [name, text] of pages) {
      if (!name.startsWith('tools/')) {
        continue
      }
      const links = [...text.matchAll(/<a href="(https?:[^"]*)"([^>]*)>/g)]

      expect(links.length).toBeGreaterThan(0)
      for (const [, , attributes] of links) {
        expect(attributes).toContain('target="_blank" rel="noopener"')
        expect(attributes).not.toContain('noreferrer')
      }
      // The screen readers are told that the link opens in a new tab.
      expect(
        text.split('(opens in a new tab)').length - 1,
      ).toBeGreaterThanOrEqual(links.length)
    }
  })

  it('names each table, and each folded value, for the screen readers', () => {
    const page = pages.get('tools/stylelint.md')

    expect(page).toContain(
      '<caption class="sr-only">Stylelint settings of @stanislas-poisson/js-dev-tools</caption>',
    )
    expect(page).toContain(
      '<summary aria-label="Show the value of order/properties-order, 2 items">2 items</summary>',
    )
  })

  it('gives each setting a heading with a unique id, so that the search leads to the setting', () => {
    for (const [name, text] of pages) {
      if (!name.startsWith('tools/')) {
        continue
      }
      const ids = [
        ...text.matchAll(/<h3 id="([^"]+)" class="setting-name">/g),
      ].map((match) => match[1])
      const rows = text.split('<tr>').length - 2

      expect(ids.length).toBe(rows)
      expect(new Set(ids).size).toBe(ids.length)
    }
    expect(pages.get('tools/eslint.md')).toContain(
      '<h3 id="eqeqeq" class="setting-name">',
    )
  })

  it('keeps the indentation of a long value, and the comments of the groups of the properties', () => {
    const page = pages.get('tools/stylelint.md')

    expect(page).toContain('// positioning (')
    expect(page).toContain('\n  [\n')
  })

  it('says what a version other than the latest is', async () => {
    const old = await extract(root, {
      dataDir,
      version: '1.0.0',
      latest: '3.1.0',
      siteRoot: '/js-dev-tools/',
    })

    expect(old.pages.get('index.md')).toContain(
      'You are reading the documentation of <strong>1.0.0</strong>',
    )
    expect(old.pages.get('index.md')).toContain('href="/js-dev-tools/"')
    expect(pages.get('index.md')).not.toContain('banner:')
  })

  it('is not published to npm with the package', () => {
    const manifest = JSON.parse(
      readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    )

    expect(manifest.files).not.toContain('docs/')
  })
})
