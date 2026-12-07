// runs the JavaScript examples in docs/pages and each published module's
// README with readme-assert, which also checks each `//=> value` comment
// against the expression on its line
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { run } from 'readme-assert';

const root = new URL('../', import.meta.url);

const pages = fileURLToPath(new URL('docs/pages/', root));

const setup = fileURLToPath(new URL('test/docs-setup.cjs', root));

/**
 * @param {URL} url
 * @returns {{ workspaces?: string[], private?: boolean }}
 */
const manifest = (url) => JSON.parse(readFileSync(url, 'utf8'));

// npm shows each module's README, so its examples get checked like the docs'.
// a module that isn't published yet, like translate, has none to run
const readmes = (manifest(new URL('package.json', root)).workspaces ?? [])
	.filter((ws) => !manifest(new URL(`${ws}/package.json`, root)).private)
	.map((ws) => `${ws}/README.md`)
	.filter((path) =>
		readFileSync(new URL(path, root), 'utf8').includes('```js'),
	);

const examples = [
	...readdirSync(pages)
		.filter((page) => page.endsWith('.md'))
		.map((page) => `docs/pages/${page}`),
	...readmes,
];

describe('the docs examples', () => {
	for (const path of examples) {
		it(`run in ${path}`, async () => {
			const { exitCode, stdout, stderr } = await run(
				fileURLToPath(new URL(path, root)),
				{ all: true, require: [setup] },
			);

			assert.equal(exitCode, 0, `${stdout}\n${stderr}`);
		});
	}
});
