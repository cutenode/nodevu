/**
 * @file Points the ranges the modules depend on each other with at each module's current version.
 *
 * uppt bumps the `version` of each module it releases on the release branch
 * but leaves these ranges as they were, since it expects `workspace:` ranges,
 * which npm doesn't have. After a major bump they no longer match the
 * workspace, so npm installs the old versions from the registry, and the
 * release would publish modules that depend on them. In GitHub Actions this commits the fix to the branch
 * the run is on. Anywhere else it writes the files.
 *
 * @example
 * ```js
 * // node tools/release/ranges.mjs
 * import { lockstepRanges } from './tools/release/ranges.mjs';
 *
 * lockstepRanges(new Map([['a/package.json', { name: 'a', version: '2.0.0' }]])).size; // 0
 * ```
 */
import { readFileSync, writeFileSync } from 'node:fs';

/**
 * The parts of a package.json this reads and changes.
 *
 * @public
 * @example
 * ```js
 * const manifest = { name: '@nodevu/core', version: '2.0.0', dependencies: { '@nodevu/opt': '^2.0.0' } };
 * ```
 *
 * @typedef {object} Manifest
 * @property {string} name The module's npm name.
 * @property {string} version The module's version.
 * @property {Record<string, string>} [dependencies] What it depends on, by name.
 * @property {Record<string, string>} [devDependencies] What its tests and tools depend on, by name.
 * @property {Record<string, string>} [peerDependencies] What its user installs next to it, by name.
 * @property {Record<string, string>} [optionalDependencies] What it uses when it can install it, by name.
 */

/**
 * The package.json fields that name other modules.
 *
 * @example
 * ```js
 * fields.includes('peerDependencies'); // true
 * ```
 *
 * @type {readonly ('dependencies' | 'devDependencies' | 'peerDependencies' | 'optionalDependencies')[]}
 */
const fields = [
	'dependencies',
	'devDependencies',
	'peerDependencies',
	'optionalDependencies',
];

/**
 * Sets each range naming another module to `^` and its version, and returns the manifests that changed.
 *
 * A `*` range is left as it is, since it takes whatever the workspace has.
 *
 * @public
 * @example
 * ```js
 * const changed = lockstepRanges(
 *   new Map([
 *     ['opt/package.json', { name: '@nodevu/opt', version: '2.0.0' }],
 *     ['core/package.json', { name: '@nodevu/core', version: '2.0.0', dependencies: { '@nodevu/opt': '^1.1.0' } }],
 *   ]),
 * );
 *
 * changed.get('core/package.json')?.dependencies; // { '@nodevu/opt': '^2.0.0' }
 * ```
 *
 * @param {Map<string, Manifest>} manifests - Every module's package.json, keyed by its path.
 * @returns {Map<string, Manifest>} The manifests whose ranges changed, with the new ranges.
 */
export function lockstepRanges(manifests) {
	const versions = new Map(
		[...manifests.values()].map(({ name, version }) => [name, version]),
	);

	/** @type {Map<string, Manifest>} */
	const changed = new Map();

	for (const [path, manifest] of manifests) {
		const updated = structuredClone(manifest);

		for (const field of fields) {
			const ranges = updated[field] ?? {};

			for (const name of Object.keys(ranges)) {
				const version = versions.get(name);

				if (version !== undefined && ranges[name] !== '*') {
					ranges[name] = `^${version}`;
				}
			}
		}

		if (JSON.stringify(updated) !== JSON.stringify(manifest)) {
			changed.set(path, updated);
		}
	}

	return changed;
}

/**
 * Commits the changed manifests to the branch the GitHub Actions run is on, as the token's owner.
 *
 * @example
 * ```js
 * await commit(new Map([['core/package.json', '{}\n']]));
 * ```
 *
 * @param {Map<string, string>} files - The new contents of each file, keyed by its path.
 * @returns {Promise<void>} Resolves once the commit is on the branch.
 * @throws {Error} When GitHub refuses the commit, such as when the branch moved since the run started.
 */
async function commit(files) {
	const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_REF_NAME, GITHUB_SHA } =
		process.env;

	const response = await fetch('https://api.github.com/graphql', {
		method: 'POST',
		headers: { authorization: `bearer ${GITHUB_TOKEN}` },
		body: JSON.stringify({
			query:
				'mutation ($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }',
			variables: {
				input: {
					branch: {
						repositoryNameWithOwner: GITHUB_REPOSITORY,
						branchName: GITHUB_REF_NAME,
					},
					expectedHeadOid: GITHUB_SHA,
					message: {
						headline: "chore: point the modules at each other's new versions",
					},
					fileChanges: {
						additions: [...files].map(([path, contents]) => ({
							path,
							contents: Buffer.from(contents).toString('base64'),
						})),
					},
				},
			},
		}),
	});

	/** @type {{ errors?: { message: string }[], data?: { createCommitOnBranch: { commit: { oid: string } } } }} */
	const result = await response.json();

	if (!response.ok || result.errors) {
		throw new Error(
			`GitHub refused the commit (${response.status}): ${JSON.stringify(result.errors)}`,
		);
	}

	console.log(`committed ${result.data?.createCommitOnBranch.commit.oid}`);
}

if (import.meta.main) {
	const root = new URL('../../', import.meta.url);

	/** @type {{ workspaces: string[] }} */
	const { workspaces } = JSON.parse(
		readFileSync(new URL('package.json', root), 'utf8'),
	);

	const manifests = new Map(
		workspaces.map((ws) => [
			`${ws}/package.json`,
			JSON.parse(readFileSync(new URL(`${ws}/package.json`, root), 'utf8')),
		]),
	);

	const files = new Map(
		[...lockstepRanges(manifests)].map(([path, manifest]) => [
			path,
			`${JSON.stringify(manifest, null, '\t')}\n`,
		]),
	);

	console.log(`ranges changed in: ${[...files.keys()].join(', ') || 'none'}`);

	if (files.size > 0 && process.env.GITHUB_ACTIONS === 'true') {
		await commit(files);
	} else {
		for (const [path, contents] of files) {
			writeFileSync(new URL(path, root), contents);
		}
	}
}
