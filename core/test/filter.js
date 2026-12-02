const assert = require('node:assert');
const { rejects } = require('node:assert');
const { before, describe, it } = require('node:test');
const fc = require('fast-check');
const nodevu = require('../index');
const { at } = require('@nodevu/fixtures');

describe('the versions option', async () => {
	/** @type {import('../index').Data} */
	let full;

	before(async () => {
		full = await nodevu(at());
	});

	it("should return core's structure with only the versions passed", async () => {
		// Act
		const data = await nodevu({ ...at(), versions: ['17.2.0', '16.12.0'] });

		// Assert
		assert.deepStrictEqual(data, {
			v17: {
				...full.v17,
				releases: { 'v17.2.0': full.v17.releases['v17.2.0'] },
			},
			v16: {
				...full.v16,
				releases: { 'v16.12.0': full.v16.releases['v16.12.0'] },
			},
		});
	});

	it("should keep core's order, not the order the versions are passed in", async () => {
		// Act
		const data = await nodevu({
			...at(),
			versions: ['16.0.0', '17.2.0', '16.12.0'],
		});

		// Assert
		assert.deepStrictEqual(Object.keys(data), ['v17', 'v16']);
		assert.deepStrictEqual(Object.keys(data.v16.releases), [
			'v16.12.0',
			'v16.0.0',
		]);
	});

	it('should take versions with or without their v, and each one once', async () => {
		// Act
		const data = await nodevu({
			...at(),
			versions: ['v17.2.0', '17.2.0', 'v0.10.48', '0.10.48'],
		});

		// Assert
		assert.deepStrictEqual(data, {
			v17: {
				...full.v17,
				releases: { 'v17.2.0': full.v17.releases['v17.2.0'] },
			},
			'v0.10': {
				...full['v0.10'],
				releases: { 'v0.10.48': full['v0.10'].releases['v0.10.48'] },
			},
		});
	});

	it('should return no release lines for an empty array', async () => {
		// Act
		const data = await nodevu({ ...at(), versions: [] });

		// Assert
		assert.deepStrictEqual(data, {});
	});

	it('should return every release when versions is left out', async () => {
		// Act
		const data = await nodevu({ ...at(), versions: undefined });

		// Assert
		assert.deepStrictEqual(data, full);
	});

	it('should hold exactly the releases asked for, from any set of them', async () => {
		const keys = Object.values(full).flatMap((line) =>
			Object.keys(line.releases),
		);

		await fc.assert(
			fc.asyncProperty(fc.subarray(keys, { maxLength: 20 }), async (picked) => {
				// Act
				const data = await nodevu({ ...at(), versions: picked });

				// Assert
				for (const [name, line] of Object.entries(data)) {
					const { releases, ...rest } = full[name];
					const { releases: kept, ...keptRest } = line;

					assert.deepStrictEqual(keptRest, rest);
					assert.notDeepStrictEqual(kept, {});

					for (const [key, release] of Object.entries(kept)) {
						assert.deepStrictEqual(release, releases[key]);
					}
				}

				const returned = Object.values(data).flatMap((line) =>
					Object.keys(line.releases),
				);

				// picked keeps keys' order, which is core's
				assert.deepStrictEqual(returned, picked);
			}),
		);
	});

	it('should name every version the index does not have', async () => {
		// Act
		const data = nodevu({
			...at(),
			versions: ['17.2.0', '99.0.0', 'v16.99.0'],
		});

		// Assert
		await rejects(data, {
			message: 'The index has no release for: "99.0.0", "16.99.0"',
		});
	});

	it('should reject versions that are not an array', async () => {
		// Act. the cast lets a JavaScript caller's mistake through the types
		const data = nodevu({
			...at(),
			versions: /** @type {string[]} */ (/** @type {unknown} */ ('17.2.0')),
		});

		// Assert
		await rejects(data, { message: `versions isn't an array: "17.2.0"` });
	});
});
