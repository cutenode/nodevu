const assert = require('node:assert');
const staticData = require('../index');
const { describe, it } = require('node:test');

/**
 * The versions in a release line's security and support data, leaving out
 * the ones it doesn't have.
 *
 * @param {import('@nodevu/core').Security} [security]
 * @param {import('@nodevu/core').Support} [support]
 */
function versions(security, support) {
	return [
		...(security?.all ?? []),
		security?.newest,
		security?.oldest,
		support?.lts?.newest,
		support?.lts?.oldest,
	].filter((version) => version !== undefined);
}

describe('test that every version in the static data starts with a v', async () => {
	it('should have a v in default.json', () => {
		for (const [line, data] of Object.entries(staticData.default)) {
			const found = [
				...Object.keys(data.releases),
				...versions(data.security, data.support),
			];

			for (const version of found) {
				assert.match(version, /^v\d/, line);
			}
		}
	});

	it('should have a v in releases.json, security.json and support.json', () => {
		for (const line of Object.keys(staticData.default)) {
			const found = [
				...Object.keys(staticData.releases[line]),
				...versions(staticData.security[line], staticData.support[line]),
			];

			for (const version of found) {
				assert.match(version, /^v\d/, line);
			}
		}
	});
});
