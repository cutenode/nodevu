const assert = require('node:assert');
const { describe, it } = require('node:test');
const nodevu = require('../index');
const { at } = require('@nodevu/fixtures');

// schedule.json starts at v0.8 and leaves out the odd 0.x lines
const unscheduled = [
	'v0.1',
	'v0.2',
	'v0.3',
	'v0.4',
	'v0.5',
	'v0.6',
	'v0.7',
	'v0.9',
	'v0.11',
];

describe('release lines schedule.json has no start date for', async () => {
	it('should mark every line before v0.8 and the odd 0.x lines as ended', async () => {
		// Act
		const data = await nodevu(at());

		// Assert
		for (const line of unscheduled) {
			assert.deepStrictEqual(
				data[line].support,
				{
					codename: undefined,
					lts: undefined,
					phases: {
						dates: {
							alpha: undefined,
							start: undefined,
							lts: undefined,
							maintenance: undefined,
							end: undefined,
						},
						current: 'end',
					},
				},
				line,
			);
		}
	});

	it('should leave them without support before any scheduled line has ended', async () => {
		// Act, the day before v0.8's end date
		const data = await nodevu(at('2014-07-30'));

		// Assert
		for (const line of unscheduled) {
			assert.strictEqual(data[line].support, undefined, line);
		}
	});

	it('should only mark lines up to the newest one that has ended', async () => {
		// Arrange
		const schedule = { v20: { start: '2023-04-18', end: '2026-04-30' } };

		const index = ['v28.0.0', 'v20.0.0', 'v19.0.0'].map((version) => ({
			version,
			files: ['src'],
		}));

		// Act
		const data = await nodevu({
			fetch: async (url) =>
				Response.json(String(url).endsWith('schedule.json') ? schedule : index),
			now: '2028-01-01',
		});

		// Assert
		assert.strictEqual(data.v28.support, undefined);
		assert.strictEqual(data.v20.support?.phases.current, 'end');
		assert.strictEqual(data.v19.support?.phases.current, 'end');
	});
});
