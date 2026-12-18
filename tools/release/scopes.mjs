/**
 * @file Checks that a breaking PR title also names the modules that depend on the ones it breaks.
 *
 * uppt releases a module only when a commit names it in its scope, and only
 * follows `workspace:` ranges to the modules that depend on it, which npm
 * doesn't have. So a breaking change to core that doesn't also name newest,
 * oldest, ranges and static would release a core those modules' published
 * ranges and peer ranges don't accept. In GitHub Actions this reads the title
 * from `PR_TITLE` and fails the run when it misses a module.
 *
 * @example
 * ```js
 * // PR_TITLE='feat(core)!: drop v0.x' node tools/release/scopes.mjs
 * import { unnamedDependents } from './tools/release/scopes.mjs';
 *
 * unnamedDependents('fix(core): typo', new Map()); // []
 * ```
 */
import { readFileSync } from 'node:fs';

/**
 * The parts of a package.json this reads.
 *
 * @public
 * @example
 * ```js
 * const manifest = { name: '@nodevu/newest', dependencies: { '@nodevu/core': '^3.1.0' } };
 * ```
 *
 * @typedef {object} Manifest
 * @property {string} name The module's npm name.
 * @property {Record<string, string>} [dependencies] What it depends on, by name.
 * @property {Record<string, string>} [peerDependencies] What its user installs next to it, by name.
 * @property {Record<string, string>} [optionalDependencies] What it uses when it can install it, by name.
 */

/**
 * The package.json fields that ship, so a range in them limits which versions a user gets.
 *
 * @example
 * ```js
 * fields.includes('devDependencies'); // false
 * ```
 *
 * @type {readonly ('dependencies' | 'peerDependencies' | 'optionalDependencies')[]}
 */
const fields = ['dependencies', 'peerDependencies', 'optionalDependencies'];

/**
 * Lists the scopes a breaking title is missing: every module that depends on one it names, directly or through another.
 *
 * A module's scope is the last part of its npm name, which is what uppt
 * matches (`static` for `@nodevu/static`). A title that isn't breaking
 * misses nothing.
 *
 * @public
 * @example
 * ```js
 * const manifests = new Map([
 *   ['core', { name: '@nodevu/core' }],
 *   ['newest', { name: '@nodevu/newest', dependencies: { '@nodevu/core': '^3.1.0' } }],
 * ]);
 *
 * unnamedDependents('feat(core)!: drop v0.x', manifests); // ['newest']
 * unnamedDependents('feat(core,newest)!: drop v0.x', manifests); // []
 * ```
 *
 * @param {string} title - The PR title, which becomes the squash commit's subject.
 * @param {Map<string, Manifest>} manifests - Every module's package.json, keyed by its scope.
 * @returns {string[]} The missing scopes, sorted.
 */
export function unnamedDependents(title, manifests) {
	const [, scope = '', breaking] =
		/^\w+(?:\(([^)]*)\))?(!)?:/.exec(title) ?? [];

	if (!breaking) return [];

	const scopes = new Map([...manifests].map(([key, { name }]) => [name, key]));
	const named = new Set(scope.split(',').map((s) => s.trim()));
	const needed = new Set([...named].filter((s) => manifests.has(s)));

	// keep going until a pass adds nothing, so dependents of dependents count
	for (let size = 0; size !== needed.size;) {
		size = needed.size;

		for (const [key, manifest] of manifests) {
			const loads = fields.flatMap((field) =>
				Object.keys(manifest[field] ?? {}),
			);

			if (loads.some((name) => needed.has(scopes.get(name) ?? ''))) {
				needed.add(key);
			}
		}
	}

	return [...needed].filter((s) => !named.has(s)).sort();
}

if (import.meta.main) {
	const root = new URL('../../', import.meta.url);

	/** @type {{ workspaces: string[] }} */
	const { workspaces } = JSON.parse(
		readFileSync(new URL('package.json', root), 'utf8'),
	);

	const manifests = new Map(
		workspaces.map((ws) => {
			/** @type {Manifest} */
			const manifest = JSON.parse(
				readFileSync(new URL(`${ws}/package.json`, root), 'utf8'),
			);

			return [manifest.name.split('/').at(-1) ?? ws, manifest];
		}),
	);

	const missing = unnamedDependents(process.env.PR_TITLE ?? '', manifests);

	if (missing.length > 0) {
		console.log(
			`::error::a breaking change has to release the modules that depend on it too. Add ${missing.join(', ')} to the title's scope`,
		);
		process.exitCode = 1;
	}
}
