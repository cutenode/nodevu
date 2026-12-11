// package.json's `workspaces` is the list of modules. Configs that can't read
// it name the modules again, so check each copy still matches it
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

import docKit from '../doc-kit.config.mjs';
import { lockstepRanges } from '../tools/release/ranges.mjs';

/**
 * Reads a file relative to the repository root.
 * @param {string} path
 */
function read(path) {
	return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

/**
 * The parts of a package.json this test reads.
 * @typedef {object} Manifest
 * @property {string} [name]
 * @property {string[]} [workspaces]
 * @property {{ url: string }} [repository]
 * @property {boolean} [private]
 * @property {Record<string, string>} [scripts]
 * @property {Record<string, string>} [dependencies]
 * @property {Record<string, string>} [devDependencies]
 */

/**
 * @param {string} dir
 * @returns {Manifest}
 */
function manifest(dir) {
	return JSON.parse(read(`${dir}/package.json`));
}

const root = manifest('.');

const workspaces = [...(root.workspaces ?? [])].sort();

/**
 * Maps each module's npm name to its folder.
 * @type {Map<string, string>}
 */
const folders = new Map(
	workspaces.map((ws) => [JSON.parse(read(`${ws}/package.json`)).name, ws]),
);

/**
 * The folders of the modules `ws` loads, and of the ones they load, and so on.
 * @param {string} ws
 * @returns {Set<string>}
 */
function dependsOn(ws) {
	const { dependencies = {}, devDependencies = {} } = manifest(ws);
	const found = new Set();

	for (const name of Object.keys({ ...dependencies, ...devDependencies })) {
		const folder = folders.get(name);

		if (folder === undefined) continue;

		found.add(folder);

		for (const deeper of dependsOn(folder)) found.add(deeper);
	}

	return found;
}

/**
 * Each module release.yml hands uppt, with `!` on the ones it doesn't publish.
 * @returns {string[][]}
 */
function releaseLists() {
	/** @type {{ jobs: Record<string, { steps?: { with?: { packages?: string } }[] }> }} */
	const release = parse(read('.github/workflows/release.yml'));

	return Object.values(release.jobs)
		.flatMap((job) => job.steps ?? [])
		.flatMap((step) => (step.with?.packages ? [step.with.packages] : []))
		.map((packages) => packages.trim().split('\n'));
}

describe('the workspace list', () => {
	it('matches the TypeScript project references', () => {
		/** @type {{ references: { path: string }[] }} */
		// JSON with the line comments taken out
		const tsconfig = JSON.parse(
			read('tsconfig.json').replace(/^\s*\/\/.*$/gm, ''),
		);

		assert.deepStrictEqual(
			tsconfig.references.map(({ path }) => path).sort(),
			workspaces,
		);
	});

	it("matches dependabot's npm directories", () => {
		/** @type {{ updates: { 'package-ecosystem': string, directories?: string[] }[] }} */
		const dependabot = parse(read('.github/dependabot.yml'));

		const npm = dependabot.updates.find(
			(update) => update['package-ecosystem'] === 'npm',
		);

		assert.deepStrictEqual(npm?.directories, [
			'/',
			...workspaces.map((ws) => `/${ws}`),
		]);
	});

	it("matches every package list in release.yml, and they're the same", () => {
		for (const packages of releaseLists()) {
			assert.deepStrictEqual(
				packages.map((name) => name.replace(/^!/, '')).sort(),
				workspaces,
			);
		}

		assert.equal(new Set(releaseLists().map(String)).size, 1);
	});

	// private modules, like the tests' fixtures, aren't for users
	it('has a docs page and a sidebar link for each public module', () => {
		const documented = workspaces.filter((ws) => !manifest(ws).private);

		const links = docKit.html.navigation.sidebar
			.flatMap(({ items }) => items)
			.map(({ link }) => link.slice(1))
			.filter((link) => link !== 'index')
			.sort();

		assert.deepStrictEqual(links, documented);

		for (const ws of documented) {
			assert.ok(
				existsSync(new URL(`../docs/pages/${ws}.md`, import.meta.url)),
				ws,
			);
		}
	});

	it('has a license in each module', () => {
		for (const ws of workspaces) {
			assert.ok(existsSync(new URL(`../${ws}/LICENSE`, import.meta.url)), ws);
		}
	});

	// npm rejects a provenance publish when repository.url doesn't match the
	// repo the release workflow runs in
	it('names this repository in every published module', () => {
		const [published = []] = releaseLists();

		for (const ws of published.filter((name) => !name.startsWith('!'))) {
			assert.equal(manifest(ws).repository?.url, root.repository?.url, ws);
		}
	});

	// an install of a published module would fail on a dependency that isn't
	// on npm. devDependencies don't ship, so the fixtures can stay private
	it('publishes every module a published module depends on', () => {
		const [packages = []] = releaseLists();
		const published = packages.filter((name) => !name.startsWith('!'));

		for (const ws of published) {
			for (const name of Object.keys(manifest(ws).dependencies ?? {})) {
				const folder = folders.get(name);

				if (folder === undefined) continue;

				assert.ok(published.includes(folder), `${ws} depends on ${folder}`);
			}
		}
	});

	// CI only tests a module when its files or a module it loads changed
	it('has a CI path filter for each tested module, covering what it loads', () => {
		/** @type {{ jobs: { changes: { steps: { id?: string, with?: { filters: string } }[] } } }} */
		const ci = parse(read('.github/workflows/ci.yml'));
		const step = ci.jobs.changes.steps.find(({ id }) => id === 'filter');

		/** @type {Record<string, string[]>} */
		const filters = parse(step?.with?.filters ?? '');

		for (const ws of workspaces) {
			if (!manifest(ws).scripts?.coverage) continue;

			const expected = [ws, ...dependsOn(ws)].map((folder) => `${folder}/**`);
			const paths = filters[ws] ?? [];

			for (const path of expected)
				assert.ok(paths.includes(path), `${ws}: ${path}`);
		}
	});
});

// the modules release in lockstep, so each depends on the others' current
// version. tools/release/ranges.mjs keeps the release branch that way
describe('the ranges the modules depend on each other with', () => {
	/** @type {Map<string, import('../tools/release/ranges.mjs').Manifest>} */
	const manifests = new Map(
		workspaces.map((ws) => [
			`${ws}/package.json`,
			JSON.parse(read(`${ws}/package.json`)),
		]),
	);

	it("match each module's version; run node tools/release/ranges.mjs to fix them", () => {
		assert.deepStrictEqual([...lockstepRanges(manifests).keys()], []);
	});

	it('follow a bumped module into every field that names it', () => {
		const core = manifests.get('core/package.json');

		assert.ok(core);

		const changed = lockstepRanges(
			new Map(manifests).set('core/package.json', {
				...core,
				version: '99.0.0',
			}),
		);

		assert.deepStrictEqual([...changed.keys()].sort(), [
			'newest/package.json',
			'oldest/package.json',
			'ranges/package.json',
			'static/package.json',
		]);

		const { devDependencies, peerDependencies } =
			changed.get('static/package.json') ?? {};

		assert.equal(devDependencies?.['@nodevu/core'], '^99.0.0');
		assert.equal(peerDependencies?.['@nodevu/core'], '^99.0.0');
	});

	// uppt won't rebuild a release branch that changes a module it doesn't
	// release, so translate names its siblings with `*`
	it('leave a `*` range alone', () => {
		const aliases = manifests.get('aliases/package.json');

		assert.ok(aliases);

		const changed = lockstepRanges(
			new Map(manifests).set('aliases/package.json', {
				...aliases,
				version: '99.0.0',
			}),
		);

		assert.equal(changed.has('translate/package.json'), false);
	});
});

// `exports` keeps a module's internals private: only its entry, and static's
// JSON files, can be imported by path
describe('the exports of each published module', () => {
	const require = createRequire(import.meta.url);

	const [published = []] = releaseLists();

	for (const ws of published.filter((name) => !name.startsWith('!'))) {
		const { name = ws } = manifest(ws);

		it(`${name} resolves its entry and hides its other files`, () => {
			assert.equal(
				require.resolve(name),
				fileURLToPath(new URL(`../${ws}/index.js`, import.meta.url)),
			);

			assert.throws(() => require.resolve(`${name}/package.json`), {
				code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
			});
		});
	}

	it('keeps a path inside core private', () => {
		assert.throws(() => require.resolve('@nodevu/core/util/prod/filter'), {
			code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
		});
	});

	it("exports static's JSON files", () => {
		assert.equal(
			require.resolve('@nodevu/static/data/default.json'),
			fileURLToPath(new URL('../static/data/default.json', import.meta.url)),
		);
	});
});
