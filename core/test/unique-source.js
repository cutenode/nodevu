const { deepStrictEqual, ok } = require('node:assert');
const nodevu = require('../index');
const { describe, it, beforeEach } = require('node:test');

const beforeEachTemplate = require('@nodevu/fixtures/beforeEachTemplate');

describe('check to make sure that changing sources works as expected', async () => {
	beforeEach(beforeEachTemplate);

	// failing
	it('should still return valid data when the index is a different URL from the default', async () => {
		const urls = {
			index: 'https://bnb.im/dist/index.json',
		};

		const staticData = await nodevu({ urls });
		ok(staticData.v14.support);
		ok(staticData.v8.support);
		deepStrictEqual(
			staticData.v17.releases['v17.0.0'].dependencies.npm,
			'8.1.0',
		);
		deepStrictEqual(staticData.v14.support.codename, 'Fermium');
		deepStrictEqual(staticData.v8.support.phases.current, 'end');
	});

	// failing
	it('should still return valid data when the schedule is a different URL from the default', async () => {
		const urls = {
			schedule: 'https://bnb.im/dist/schedule.json',
		};

		const staticData = await nodevu({ urls });
		ok(staticData.v14.support?.lts);
		ok(staticData.v9.support);
		deepStrictEqual(
			staticData.v17.releases['v17.0.0'].dependencies.v8,
			'9.5.172.21',
		);
		deepStrictEqual(staticData.v14.support.lts.newest, 'v14.21.3');
		deepStrictEqual(staticData.v9.support.phases.current, 'end');
	});
});
