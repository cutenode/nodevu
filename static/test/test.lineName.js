const assert = require('node:assert');
const { describe, it } = require('node:test');
const { lineName, releases, support } = require('../index');

describe('lineName', async () => {
	it('should read every way of writing a release line from the issue', () => {
		for (const name of [
			'v16,0',
			'v16.0.0',
			'16',
			'16,0',
			'16.0.0',
			'gallium',
		]) {
			assert.strictEqual(lineName(name), 'v16', name);
		}
	});

	it('should read every codename in any case, alone or after lts/', () => {
		const lines = Object.entries(support).filter(([, line]) => line.codename);

		// every LTS line since v4 has a codename
		assert.ok(lines.length >= 12);

		for (const [line, { codename = '' }] of lines) {
			for (const name of [
				codename,
				codename.toLowerCase(),
				codename.toUpperCase(),
				`lts/${codename.toLowerCase()}`,
				`LTS/${codename}`,
			]) {
				assert.strictEqual(lineName(name), line, name);
			}
		}
	});

	it('should read every release and line name as its line, however it is written', () => {
		for (const [line, lineReleases] of Object.entries(releases)) {
			assert.strictEqual(lineName(line), line);
			assert.strictEqual(lineName(line.slice(1)), line);
			assert.strictEqual(lineName(line.replaceAll('.', ',')), line);

			for (const [version, release] of Object.entries(lineReleases)) {
				assert.strictEqual(release.semver.line, line);

				for (const name of [
					version,
					version.slice(1),
					version.replaceAll('.', ','),
					version.toUpperCase(),
				]) {
					assert.strictEqual(lineName(name), line, name);
				}
			}
		}
	});

	it('should name the 0.x lines by their minor', () => {
		assert.strictEqual(lineName('0.10'), 'v0.10');
		assert.strictEqual(lineName('v0,12'), 'v0.12');
		assert.strictEqual(lineName('0.8.28'), 'v0.8');
	});

	it('should read pre-release and build versions, like process.version on a nightly', () => {
		assert.strictEqual(lineName('v27.0.0-alpha.0.0.0'), 'v27');
		assert.strictEqual(lineName('v26.0.0-nightly20260101abcdef12'), 'v26');
		assert.strictEqual(lineName('16.0.0+build.1'), 'v16');
		assert.strictEqual(
			lineName(process.version),
			`v${process.versions.node.split('.')[0]}`,
		);
	});

	it('should ignore surrounding whitespace', () => {
		assert.strictEqual(lineName('  v20\n'), 'v20');
		assert.strictEqual(lineName('\tiron '), 'v20');
	});

	it('should name a numbered line without checking that it exists', () => {
		assert.strictEqual(lineName('999'), 'v999');
		assert.strictEqual(lineName('v0.99'), 'v0.99');
	});

	it('should drop leading zeros without rounding a long number', () => {
		assert.strictEqual(lineName('016'), 'v16');
		assert.strictEqual(lineName('0.010'), 'v0.10');
		assert.strictEqual(lineName('00.5'), 'v0.5');
		assert.strictEqual(
			lineName('99999999999999999999'),
			'v99999999999999999999',
		);
	});

	it('should throw for anything else, naming it', () => {
		for (const name of [
			'',
			' ',
			'v',
			'0',
			'v0',
			'0,',
			'16.',
			'.16',
			'16..0',
			'16.0.0.0',
			'16.0.0-',
			'16.0-alpha',
			'16.x',
			'>=16',
			'^16.0.0',
			'v 16',
			'lts/*',
			'lts/16',
			'lts/latest',
			'current',
			'unobtainium',
			'gallium16',
			'toString',
			null,
			undefined,
			16,
			0.1,
			['16'],
		]) {
			assert.throws(
				() => lineName(/** @type {string} */ (/** @type {unknown} */ (name))),
				{ message: `Unknown release line: ${JSON.stringify(name)}` },
				String(name),
			);
		}
	});
});
