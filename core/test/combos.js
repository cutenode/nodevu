const assert = require('node:assert');
const nodevu = require('../index');
const { describe, it, beforeEach } = require('node:test');
const { fetch: undiciFetch } = require('undici');

const beforeEachTemplate = require('@nodevu/fixtures/beforeEachTemplate');

/** @param {import('../index').Data} data */
function check(data) {
	assert.ok(data.v14.support?.lts);
	assert.ok(data.v9.support);
	assert.ok(data.v8.support);
	// releases checks
	assert.deepStrictEqual(
		data.v17.releases['v17.0.0'].dependencies.npm,
		'8.1.0',
	);
	assert.deepStrictEqual(
		data.v17.releases['v17.0.0'].dependencies.v8,
		'9.5.172.21',
	);
	// support checks
	assert.deepStrictEqual(data.v14.support.codename, 'Fermium');
	assert.deepStrictEqual(data.v14.support.lts.newest, 'v14.21.3');
	assert.deepStrictEqual(data.v9.support.phases.current, 'end');
	assert.deepStrictEqual(data.v8.support.phases.current, 'end');
	// security checks
	assert.deepStrictEqual(data.v12.security.all.length, 15);
	assert.deepStrictEqual(data.v12.security.newest, 'v12.22.11');
	assert.deepStrictEqual(data.v12.security.oldest, 'v12.8.1');
}

const now = require('@nodevu/fixtures/data/now.json');

describe('check to make sure that combining options works as expected', async () => {
	beforeEach(beforeEachTemplate);

	it('should work with a different fetch', async () => {
		const staticData = await nodevu({ fetch: undiciFetch });

		check(staticData);
	});

	it('should still return valid data when the index is a different URL from the default while also using static now', async () => {
		const urls = {
			index: 'https://bnb.im/dist/index.json',
		};

		const staticData = await nodevu({ now, urls });

		check(staticData);
	});

	it('should still return valid data when the schedule is a different URL from the default while also using static now', async () => {
		const urls = {
			schedule: 'https://bnb.im/dist/schedule.json',
		};

		const staticData = await nodevu({ now, urls });

		check(staticData);
	});

	it('should still return valid data when the index and the schedule are a different URL from the default while also using static now', async () => {
		const urls = {
			index: 'https://bnb.im/dist/index.json',
			schedule: 'https://bnb.im/dist/schedule.json',
		};

		const staticData = await nodevu({ now, urls });

		check(staticData);
	});
});
