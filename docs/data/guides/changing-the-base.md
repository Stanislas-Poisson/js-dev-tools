---
title: Changing the base
description: How a project changes the rules of ESLint, Prettier, Stylelint, Vitest, TypeScript and markdownlint without copying the rules of the package.
---

A project writes only what is its own: a rule it changes, an option it needs. Each tool has its own way to do it. The files below are the ones at the root of the project: the thin files of the package are the starting point (see each tool for its file).

## ESLint

```js
// eslint.config.js
import base from '@stanislas-poisson/js-dev-tools/eslint'

export default [...base, { rules: { 'no-console': 'warn' } }]
```

## Prettier

```js
// prettier.config.js
import base from '@stanislas-poisson/js-dev-tools/prettier'

// Only what is specific to the project is written here.
export default { ...base }
```

## Stylelint

```js
// stylelint.config.js
import base from '@stanislas-poisson/js-dev-tools/stylelint'

export default { ...base }
```

To change the order of the properties or of the elements of a block, a project builds its own configuration with `createStylelintConfig`. Each option is a function that receives the list (a copy) and returns the new one, so that it can add, remove or reorder anything:

```js
import { createStylelintConfig } from '@stanislas-poisson/js-dev-tools/stylelint'

export default createStylelintConfig({
  // add a property after another, remove one, or move one
  properties: (list) => {
    list.splice(list.indexOf('cursor') + 1, 0, 'my-property')

    return list.filter((property) => property !== 'float')
  },
  // any other rule of the project
  rules: { 'color-named': 'never' },
})
```

`propertyGroups` (the properties by group, in order), `propertiesOrder` and `blockOrder` are exported too.

## Vitest

```js
// vitest.config.js
import { mergeConfig } from 'vitest/config'
import base from '@stanislas-poisson/js-dev-tools/vitest'

export default mergeConfig(base, { test: { environment: 'jsdom' } })
```

## TypeScript

```json
{
  "extends": "@stanislas-poisson/js-dev-tools/tsconfig"
}
```

## markdownlint

```json
{
  "extends": "./node_modules/@stanislas-poisson/js-dev-tools/config/.markdownlint.json"
}
```
