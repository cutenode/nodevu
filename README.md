# nodevu

nodevu is a Node.js Version Utility meant to collect, merge, and reason about Node.js versions in a way that's explicitly developer friendly. Its docs live at [nodevu.dev](https://nodevu.dev/).

nodevu is composed of a set of modules, each supporting Node.js 24 and later:

- Foundational Modules
  - [core](./core/): this is the core, online-only module. It calls out to sources that have version information about Node.js and does the heavy lifting of coercion, merging, and reasoning about that data into a format that is easily accessible and (hopefully!) extremely useful. It transparently provides data from the sources it fetches from, but also adds additional useful context that it figures out based on time, context, and other signals.
  - [static](./static/): this is the offline-only version of nodevu. It's simply an interface to both the full context of [core](./core/), in addition to a few subsets of the data core provides. It is automatically updated when there's new information available, though there aren't guarantees on when that will be available. This is mostly useful if you're not particularly picky about when your version information is available. It also turns any way of writing a release line (`16,0`, `v16.0.0`, `gallium`) into its name (`v16`).
- Additional Utilities
  - [oldest](./oldest/): this is a utility for finding the oldest LTS or Security release in a Node.js release line.
  - [newest](./newest/): this is a utility for finding the newest LTS or Security release in a Node.js release line.
  - [ranges](./ranges/): a module that provides information about ranges of Node.js versions.
  - [aliases](./aliases/): a module that provides information about aliases for Node.js versions.
  - [translate](./translate/): a module that translates from the version structure that the Node.js project proposed for the `support` property in `package.json` to [aliases](./aliases/).
- Helper Modules
  - [parsefiles](./parsefiles/): this is a utility for parsing the `files` property of the [Node.js distributions JSON](https://nodejs.org/dist/index.json) file to understand the available files for any given set of identifiers from that list. It also provides additional, potentially useful information.
  - [opt](./opt/): this is a utility for generating a usable `options` for `@nodevu/core`.
  - [fetchindex](./fetchindex/): this is a utility for fetching `/dist/index.json` from `nodejs.org` for `@nodevu/core`. Might be useful for other projects.

## Development

Installing needs npm 11.17 or newer, which ships with Node.js 24 and later. `.npmrc` skips packages published in the last 3 days and blocks git and URL dependencies. npm only runs the dependency install scripts that `allowScripts` in `package.json` approves, and `npm approve-scripts <pkg>` adds one pinned to its installed version.

- `npm test` and `npm run coverage` run every module's tests. The tests share the release data snapshot and its helpers through `fixtures/`, a private workspace that isn't published. `npm run test:update -w fixtures` refreshes the snapshot.
- `npm run lint` checks the whole repo with oxlint (warnings fail it too) and oxfmt, and checks with [docov](https://github.com/cutenode/docov) that everything the modules export has JSDoc with a description, and that the JSDoc is well formed: a description on each tag, a `@param` for each parameter, and no unknown tags. `docov.jsonc` sets what it scans and which checks run, and `tsdoc.json` lists the JSDoc tags it knows past TSDoc's own. `npm run lint:harden` tests `tools/harden/` and runs [@lavamoat/harden](https://github.com/LavaMoat/LavaMoat/tree/main/packages/harden) to check that `.npmrc` and `package.json` keep every hardening setting, except the ones `tools/harden/decisions.json` turns off. `tools/oxlint/nodevu/` holds the repo's own oxlint rule, which stops code from reaching into another package's folder by relative path, and `npm run lint:rules` tests it. `npm run lint:pack` packs every module and checks the tarball with [publint](https://publint.dev) and [Are the Types Wrong?](https://arethetypeswrong.github.io). `npm run lint:workspaces` checks that every config naming the modules (tsconfig, CI, release, Dependabot, the docs sidebar) matches `workspaces` in `package.json`, and that release.yml publishes every module a published module depends on. It also checks that the modules name each other at their current versions: `node tools/release/ranges.mjs` fixes them, and release.yml runs it on each release branch, since uppt only bumps `version`. It also tests `tools/release/scopes.mjs`, which the PR title check runs. `npm run lint:docs` runs the JavaScript examples in `docs/pages/` and the published modules' READMEs with [readme-assert](https://readme-assert.laat.dev) against the `@nodevu/fixtures` snapshots, and checks each `//=> value` comment. `npm run knip` runs [knip](https://knip.dev) to find unused files, exports and dependencies. `knip.jsonc` lists what it skips and why. `npm run lint` runs all of them.
- CI also checks spelling with [typos](https://github.com/crate-ci/typos) (`_typos.toml` lists words it shouldn't flag), relative links and anchors with [lychee](https://lychee.cli.rs), the workflows with [actionlint](https://github.com/rhysd/actionlint) and [zizmor](https://docs.zizmor.sh), and that a PR adds no runtime dependency with a known advisory or a licence outside the list in `ci.yml`. A weekly run tests every module on Linux, macOS and Windows, tries 50 times as many fast-check cases, and checks external links, and [OpenSSF Scorecard](https://scorecard.dev) rates the repo's supply-chain setup.
- `npm run types` type-checks the JSDoc, the tests and the scripts, and writes each module's TypeScript declarations to its `types/` folder. Commit them: CI fails when they're out of date.
- `npm run docs:dev` builds the docs from `docs/pages/` with [doc-kit](https://doc-kit.nodejs.org/) and serves them locally. `npm run docs` only builds them, into `out/`.

Merging to `main` publishes the docs to GitHub Pages, and commits the JSDoc and test coverage to the `stats-data` branch, which [cutenode.io](https://cutenode.io/nodevu/) reads for its stats.

## Releases

Each module has its own version, and [uppt](https://github.com/danielroe/uppt) releases it from the [Conventional Commits](https://www.conventionalcommits.org) title of each squash-merged PR. The title's scope picks the modules to release: `fix(core):` releases `@nodevu/core`, and `feat(core,opt):` releases both. A title has to have a scope, and one that names no module (`ci`, `deps`) releases nothing. The nightly data PR is titled `feat(static): update data`, so new data releases only `@nodevu/static`.

- A breaking change (`!`) also has to name every module that depends on the ones it breaks, so they release with ranges that accept the new major: `feat(core,newest,oldest,ranges,static)!:`. The PR title check fails until it does.
- Dependabot titles runtime dependency bumps `fix(deps):`, which releases nothing. Retitle one that should ship to name its modules, such as `fix(core,opt): bump luxon`.

Each push to `main` updates one draft release PR from `release/main-pending`. Merging it tags each released module `@nodevu/<module>@X.Y.Z`, cuts a GitHub release on a `release-YYYY-MM-DD` tag, and stages the modules on npm. Releases up to v3.1.0 were tagged `vX.Y.Z` and released every module together.
