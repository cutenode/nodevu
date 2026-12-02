const assert = require('node:assert');
const ranges = require('../index');
const { at } = require('./fixtures');
const { describe, it } = require('node:test');

// tests that every version ranges returns starts with a v
describe('check that "v"s are where they should be', async () => {
	it('should include the letter v before every version', async () => {
		const data = await ranges(undefined, at());

		// the LTS and security fields come from core, so check they're filled in
		// before checking their v
		assert.ok(data.all?.newestLts);
		assert.ok(data.all.newestSecurity);
		assert.ok(data.current?.oldestSecurity);
		assert.ok(data.current.newestSecurity);

		for (const alias of /** @type {const} */ ([
			'lts/latest',
			'lts/active',
			'lts/maintenance',
		])) {
			assert.ok(data[alias]?.oldestLts, alias);
			assert.ok(data[alias].oldestSecurity, alias);
			assert.ok(data[alias].newestLts, alias);
			assert.ok(data[alias].newestSecurity, alias);
		}

		// loop over every range (all, current, lts/latest, lts/active,
		// lts/maintenance, and eol) and check that its versions and every
		// field pointing at one start with a v
		for (const [alias, range] of Object.entries(data)) {
			const { versions, ...fields } = range;

			for (const version of [...versions, ...Object.values(fields)]) {
				assert.match(String(version), /^v\d/, alias);
			}
		}
	});
});
