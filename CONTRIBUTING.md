# Contributing

Thank you for helping. js-dev-tools gives the quality tools configuration of the JavaScript and TypeScript projects: ESLint, Prettier, Stylelint, Vitest, TypeScript and markdownlint.

---

## Development workflow

| Step | Command / Action | Description |
| :--- | :--- | :--- |
| **1. Issue** | Open or pick an issue | One branch and one pull request per issue. |
| **2. Install** | `npm ci` | Install the dependencies. |
| **3. Branch** | `git checkout -b feature/#TICKET-name develop` | Create a branch from `develop`. |
| **4. Code** | *(your IDE)* | Keep the change small, and write its test. |
| **5. Check** | `npm run quality` | Run the whole quality gate: ESLint, Prettier, markdownlint, the tests and the structure tests. `npm run quality:fix` applies the fixes first. |
| **6. Commit** | `git commit -m "type(scope): #TICKET subject"` | Use the format of the [zairakai handbook][handbook-git-rules], in English, with a subject of 50 characters at most (after the type, the scope and the ticket). |
| **7. Push** | `git push origin feature/#TICKET-name` | Push and open a pull request to `develop`. |

A pull request needs a review and is merged with a merge commit.

---

## Checks

| Command | Tool | Description |
| :--- | :--- | :--- |
| `npm run eslint` | ESLint | Lint the configurations and the tests with the shipped rules. |
| `npm run prettier` | Prettier | Check the format. `npm run prettier:fix` fixes it. |
| `npm run markdownlint` | markdownlint | Lint the Markdown files. |
| `npm test` | Vitest | Check that every configuration loads, and that the decisions of the base hold: the options of Prettier, the rules of ESLint and Stylelint, the settings of Vitest and TypeScript, the ignore lists and `.npmrc`. A decision that changes is changed in its test too. |
| `npm run bats` | BATS | Check the structure of the repository: the files that must exist and the contents that must stay (no long dash, the icon in the README, the standard `.gitignore` block…). |
| `npm run quality` | All | The whole gate, in this order: ESLint, Prettier, markdownlint, tests, structure tests. |
| `npm run quality:fix` | ESLint, Prettier, markdownlint | Apply every fix that a tool can make (`eslint:fix`, `prettier:fix`, `markdownlint:fix`). The tests have no fix: run `npm run quality` after it. Each script also has the name of the other repositories (`eslint-fix`, `prettier-fix`, `markdownlint-fix`, `quality-fix`). |

A rule must not be disabled to hide an error, and an exclusion is explained where it is written.

The `ci` check runs the same commands and must pass before a change reaches `develop` or `main`.

---

## Releasing

Reserved to the maintainer. Tags are plain `X.Y.Z`, signed, and made on `main` only.

1. Raise the version in `package.json` and `package-lock.json` with a `chore(release): X.Y.Z` pull request into `develop`: the `Release` workflow fails when `package.json` does not hold the version of the tag.
2. Merge `develop` into `main` with a pull request, and wait for the CI of `main`.
3. Tag the merge commit and push the tag:

   ```bash
   git checkout main && git pull
   git tag -s 1.0.0 -m "1.0.0"
   git push origin 1.0.0
   ```

4. The `Release` workflow checks that the tag is on `main` and that the CI passed on that commit, then creates the GitHub release. Its notes list the merged pull requests by label and give the `npm install` line.
5. The workflow then publishes the version on npm, with the provenance of the build.
6. The `Docs` workflow then rebuilds the documentation site: the new version is the root of the site once it has finished.

---

## Documentation site

The site lists every setting of every tool: its value, what it does, why the package chose it, and the file that sets it. It is **generated** from the configuration files, so nothing is copied by hand and a page cannot drift from the code. `tests/docs.test.js` fails when it does.

| Where | What |
| :--- | :--- |
| `docs/scripts/extract.mjs` | Reads the configuration files and the tools themselves, and writes the pages. |
| `docs/data/reasons.json` | The reason why the package chose a setting. **This is the file to edit** to explain a choice. |
| `docs/data/intros.json` | The paragraph that opens the page of each tool. |
| `docs/data/annotations.json` | Names the groups that a long list is made of, so that each group gets a comment. |
| `docs/data/site.json` | What the site says that `package.json` does not: the page the name of the author links to (his own site, not the GitHub profile of `package.json`). |

- A reason is written as `tool.setting`, for example `eslint.eqeqeq`. A rule that a layer sets only for some files is written `eslint.no-console [files of the layer]`. A reason for a setting that does not exist makes the build fail.
- Write the reason where the choice is made: in the same commit as the setting.
- Try the site: in the Node image, `cd docs && npm ci && npm run build`, then serve `docs/dist`.
- `docs/scripts/publish.sh` builds the site of every released version from its own tag, and of `main` as `next`; the latest is the root of the site. The `Docs` workflow runs it after each release. A tag without `docs/package.json` predates the documentation and is skipped.
- The table of contents is a plain list of links: no entry is marked as the current one. Starlight marks the heading that reaches the top of the screen, which on a short page skips the last headings, so `custom.css` puts that mark aside.
- A link to another site opens in a new tab (`rel="noopener noreferrer"`): the plugin `rehype-external-links` does it for the Markdown, the generator for the tables of the settings, and the components for the header and the footer.
- Only the latest version is indexed, at the root of the site: the address of that version (`/3.2.0/…`) is the same page, so its canonical link points to the root, and the older versions and `next` stay readable but are `noindex` (`docs/src/route-middleware.ts`). The sitemap is the one of the root. The footer and the home page link to the repository and name the author, from `package.json` (never the email).
- The pages, the assets and `docs/node_modules` are not committed, and `docs/` is not published to npm.

---

## Dependencies held back

Some dependencies stay on an older version because another package does not accept the new one yet. They are listed in one place, the [dependency policy](https://gitlab.com/zairakai/dependency-policy) (`node.json`), with the reason and the condition that lifts the block. Nothing is written here by hand:

- The workflow `Policy sync` keeps the ignore rules of `.github/dependabot.yml` (between the markers `dependency-policy (npm)`) equal to the policy, with a signed pull request.
- The check `Dependency policy` fails a pull request that updates a package of the policy, in `package.json` or `package-lock.json`.
- When the peers accept the new version, the policy lifts the entry by itself, the next sync removes the rule, and Dependabot proposes the update.

The same holdbacks apply to `@zairakai/js-dev-tools`, which extends this package. A test (`tests/dependencies.test.js`) fails when a dependency has an invalid peer range.

---

## Language

Code, comments, commits, issues and pull requests are in English.

[handbook-git-rules]: https://gitlab.com/zairakai/handbook/-/blob/main/policies/git-rules.md
