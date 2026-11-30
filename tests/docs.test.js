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
      if (!name.startsWith('tools/')) continue
      const table = text.slice(
        text.indexOf('<div class="settings">'),
        text.indexOf('</div>'),
      )

      expect(table).not.toMatch(/\n\n/)
    }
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
