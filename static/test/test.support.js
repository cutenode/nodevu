const assert = require('node:assert');
const staticData = require('../index');
const { support } = require('../index');
const { describe, it } = require('node:test');

// always feel free to add more checks here - any addition will help ensure that we're even more solid.
//
// these tests are also generally copy/pasted between the test files - both in this file and in core. why?
// specifically because we want to be sure the data is consistent *and* because we want to be sure that
// the various ways of accessing the data produce consistent results.

/** @param {Record<string, import('@nodevu/core').Support>} data */
function check(data) {
	// support checks
	assert.deepStrictEqual(data.v14.codename, 'Fermium');
	assert.deepStrictEqual(data.v12.lts?.newest, 'v12.22.12');
	assert.deepStrictEqual(data.v9.phases.current, 'end');
	assert.deepStrictEqual(data.v8.phases.current, 'end');
	// lines the release schedule doesn't list, which have no phase dates
	assert.deepStrictEqual(data['v0.11'].phases, { dates: {}, current: 'end' });
	assert.deepStrictEqual(data['v0.1'].phases, { dates: {}, current: 'end' });
}

describe('test known data in support.json export, being called from the default require', async () => {
	it('should return the correct data for all types', () => {
		check(staticData.support);
	});
});

describe('test known data in support.json export, being called from a named require', async () => {
	it('should return the correct data for all types', () => {
		check(support);
	});
});
