// a commit releases only the modules its scope names, so check what
// tools/release/scopes.mjs asks a breaking PR title to name
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { unnamedDependents } from '../tools/release/scopes.mjs';

/** @type {{ workspaces: string[] }} */
const { workspaces } = JSON.parse(
	readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

/** @type {Map<string, import('../tools/release/scopes.mjs').Manifest>} */
const manifests = new Map(
	workspaces.map((ws) => [
		ws,
		JSON.parse(
			readFileSync(new URL(`../${ws}/package.json`, import.meta.url), 'utf8'),
		),
	]),
);

describe('the scopes a breaking PR title has to name', () => {
	// uppt matches the last part of each module's name, and the docs tell
	// contributors to use the folder name
	it("are the modules' folder names", () => {
		for (const [ws, { name }] of manifests) {
			assert.equal(name.split('/').at(-1), ws);
		}
	});

	it('include every module that ships a range on core, and the ones that ship a range on those', () => {
		assert.deepStrictEqual(
			unnamedDependents('feat(core)!: drop v0.x', manifests),
			['newest', 'oldest', 'ranges', 'static'],
		);
	});

	it('pass once the title names them', () => {
		assert.deepStrictEqual(
			unnamedDependents(
				'feat(core, newest,oldest,ranges,static)!: drop v0.x',
				manifests,
			),
			[],
		);
	});

	// reversed, so a module comes before the one it depends on through
	it('include what depends on a module only through another one', () => {
		assert.deepStrictEqual(
			unnamedDependents('fix(opt)!: rename', new Map([...manifests].reverse())),
			['core', 'newest', 'oldest', 'ranges', 'static'],
		);
	});

	it('leave out modules that only use it in devDependencies', () => {
		assert.deepStrictEqual(
			unnamedDependents('feat(aliases)!: rename', manifests),
			['ranges'],
		);
	});

	it('are none for a title that is not breaking, or names no module', () => {
		assert.deepStrictEqual(unnamedDependents('feat(core): add', manifests), []);
		assert.deepStrictEqual(unnamedDependents('ci(release)!: x', manifests), []);
		assert.deepStrictEqual(unnamedDependents('not a title', manifests), []);
	});
});
