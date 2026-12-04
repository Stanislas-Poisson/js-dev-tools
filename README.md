<p align="center">
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/js-dev-tools/main/assets/banner.png" alt="JS Dev Tools: the quality tools of the JavaScript and TypeScript projects" width="720">
</p>

# JS Dev Tools

[![CI][ci-badge]][ci]
[![Tests][tests-badge]][ci]
[![Release][release-badge]][releases]
[![npm][npm-badge]][npm]
[![License][license-badge]][license]
[![Docs][docs-badge]][docs]

[![Node.js][node-badge]][node]
[![ESLint][eslint-badge]][eslint]
[![Prettier][prettier-badge]][prettier]
[![Stylelint][stylelint-badge]][stylelint]
[![Vitest][vitest-badge]][vitest]
[![TypeScript][typescript-badge]][typescript]

The quality tools of the JavaScript and TypeScript projects for the web: ESLint, Prettier, Stylelint, Vitest, TypeScript and markdownlint configurations, with the ignore files and the thin files for the editor, as a base that a project extends.

## The principle

A project does not copy the rules of the tools. It has its own small configuration files, which **extend** the rules that live in `node_modules/`. The rules are then always the ones of the installed version of this package, and the project only writes what is specific to it.

| Tool | Entry point |
| :--- | :--- |
| ESLint | `@stanislas-poisson/js-dev-tools/eslint` |
| Prettier | `@stanislas-poisson/js-dev-tools/prettier` |
| Stylelint | `@stanislas-poisson/js-dev-tools/stylelint` |
| Vitest | `@stanislas-poisson/js-dev-tools/vitest` |
| TypeScript | `@stanislas-poisson/js-dev-tools/tsconfig` |
| markdownlint | `@stanislas-poisson/js-dev-tools/markdownlint` |

## Install

```bash
npm install --save-dev @stanislas-poisson/js-dev-tools
```

Requires Node.js 24 or later.

The package installs ESLint and Prettier, with their plugins, and the plugins of Stylelint. Stylelint itself is a **required peer dependency** (npm installs it with the package): a project then has a single version, the one that the rules need. The tools whose configuration it ships but that a project chooses are **optional peer dependencies**: Vitest (with `@vitest/coverage-v8`), TypeScript and markdownlint-cli2. Install the ones you use.

## Use

A project imports the base from the entry point of each tool (table above) and writes only what is its own. The examples for each tool, and the way to change the order of the Stylelint properties, are in the guide [Changing the base](https://stanislas-poisson.github.io/js-dev-tools/guides/changing-the-base/).

## Files for the editor

The extensions of an editor (ESLint, Prettier, Stylelint, markdownlint) look for the configuration at the root of the project, in the folder of the edited file and its parents. They do not look into `node_modules/`. The `stubs/` folder holds one thin file for each tool: it has no rule of its own and extends the base. Copy the ones you need to the root of the project:

<details>
<summary>The thin files to copy, and the ignore files</summary>

| Tool | File to copy |
| :--- | :--- |
| ESLint | `stubs/eslint.config.mjs` |
| Prettier | `stubs/prettier.config.mjs` |
| Stylelint | `stubs/stylelint.config.mjs` |
| Vitest | `stubs/vitest.config.mjs` |
| TypeScript | `stubs/tsconfig.json` |
| markdownlint | `stubs/.markdownlint.json` |
| Prettier ignore | `stubs/.prettierignore` |
| Stylelint ignore | `stubs/.stylelintignore` |
| markdownlint ignore | `stubs/.markdownlintignore` |

```bash
cp node_modules/@stanislas-poisson/js-dev-tools/stubs/eslint.config.mjs .
cp node_modules/@stanislas-poisson/js-dev-tools/stubs/.markdownlint.json .
```

Add the rules of the project to the copied file (see [Use](#use)). An ignore file cannot extend another file, and a symbolic link is not published by npm: the three ignore files are **copies** of the ones in `config/`, and a test keeps them identical.

</details>

## Documentation

Every option of every tool, with its value, what it does and the reason for it, is on the [documentation site][docs], for each released version, with the guide to change the base. The conventions of the commits, the branches and the releases are in the [handbook][handbook-policies] too.

## For the zairakai projects

[`@zairakai/js-dev-tools`](https://www.npmjs.com/package/@zairakai/js-dev-tools) requires this package and adds the Makefile targets, the Git hooks, the GitLab CI templates and the automatic update of the dependencies.

## Contributing

| Command | Description |
| :--- | :--- |
| `npm run quality` | Runs every check, in order: ESLint, Prettier, markdownlint, tests, structure tests (BATS). |
| `npm run quality:fix` | Applies every fix that a tool can make: ESLint, Prettier, markdownlint (also `quality-fix`, like the other repositories). |

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## Statistics

<details>
<summary>Show the statistics</summary>

<p>
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/projects/stanislas-js-dev-tools.svg" width="420" alt="Statistics of js-dev-tools" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/stanislas-js-dev-tools/activity.svg" width="420" alt="Activity of js-dev-tools" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/stanislas-js-dev-tools/punch-card.svg" width="420" alt="Punch card of js-dev-tools" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/stanislas-js-dev-tools/releases.svg" width="420" alt="Releases of js-dev-tools" />
</p>

</details>

## License

[MIT](LICENSE). Copyright (c) 2024 Stanislas Poisson.

[ci]: https://github.com/Stanislas-Poisson/js-dev-tools/actions/workflows/ci.yml
[ci-badge]: https://github.com/Stanislas-Poisson/js-dev-tools/actions/workflows/ci.yml/badge.svg
[tests-badge]: https://img.shields.io/github/check-runs/Stanislas-Poisson/js-dev-tools/main?nameFilter=Tests%20(Node.js%2024)&label=tests
[releases]: https://github.com/Stanislas-Poisson/js-dev-tools/releases
[release-badge]: https://img.shields.io/github/v/release/Stanislas-Poisson/js-dev-tools
[npm]: https://www.npmjs.com/package/@stanislas-poisson/js-dev-tools
[npm-badge]: https://img.shields.io/npm/v/@stanislas-poisson/js-dev-tools
[license]: LICENSE
[license-badge]: https://img.shields.io/github/license/Stanislas-Poisson/js-dev-tools
[node-badge]: https://img.shields.io/badge/node.js-%3E%3D24-green.svg?logo=node.js
[node]: https://nodejs.org
[eslint-badge]: https://img.shields.io/badge/code%20style-eslint-4B32C3.svg?logo=eslint
[eslint]: https://eslint.org
[prettier-badge]: https://img.shields.io/badge/formatter-prettier-F7B93E.svg?logo=prettier
[prettier]: https://prettier.io
[stylelint-badge]: https://img.shields.io/badge/css-stylelint-263238.svg?logo=stylelint
[stylelint]: https://stylelint.io
[vitest-badge]: https://img.shields.io/badge/test-vitest-6E9F18.svg?logo=vitest
[vitest]: https://vitest.dev
[typescript-badge]: https://img.shields.io/badge/types-typescript-3178C6.svg?logo=typescript
[typescript]: https://www.typescriptlang.org
[docs-badge]: https://img.shields.io/badge/docs-online-blue
[docs]: https://stanislas-poisson.github.io/js-dev-tools/
[handbook-policies]: https://gitlab.com/zairakai/handbook/-/blob/main/policies/git-rules.md
