/**
 * @file The data `@nodevu/core` returns, and subsets of it, shipped as JSON,
 *   with a function that names release lines however they're written.
 *
 * @example
 * ```js
 * const { default: data, support } = require('@nodevu/static');
 * ```
 */

const defaultData = require('./data/default.json');
const releasesData = require('./data/releases.json');
const securityData = require('./data/security.json');
const supportData = require('./data/support.json');

/**
 * Everything `@nodevu/core` returns.
 *
 * @public
 * @example
 * ```js
 * const { default: data } = require('@nodevu/static');
 *
 * data.v16.security.newest; // 'v16.20.2'
 * ```
 */
module.exports.default = /** @type {import('@nodevu/core').Data} */ (
	defaultData
);

/**
 * The releases of each release line.
 *
 * @public
 * @example
 * ```js
 * const { releases } = require('@nodevu/static');
 *
 * releases.v17['v17.6.0'].releaseDate; // '2022-02-22'
 * ```
 */
module.exports.releases =
	/** @type {Record<string, import('@nodevu/core').ReleaseLine['releases']>} */ (
		releasesData
	);

/**
 * The security releases of each release line.
 *
 * @public
 * @example
 * ```js
 * const { security } = require('@nodevu/static');
 *
 * security.v16.oldest; // 'v16.4.1'
 * ```
 */
module.exports.security =
	/** @type {Record<string, import('@nodevu/core').Security>} */ (securityData);

/**
 * The support phases of each release line the release schedule lists.
 *
 * @public
 * @example
 * ```js
 * const { support } = require('@nodevu/static');
 *
 * support.v20.codename; // 'Iron'
 * ```
 */
module.exports.support =
	/** @type {Record<string, import('@nodevu/core').Support>} */ (supportData);

/**
 * The release line each LTS codename names, keyed by the codename in lower
 * case, from `support`.
 *
 * @example
 * ```js
 * codenames.get('gallium'); // 'v16'
 * ```
 */
const codenames = new Map(
	Object.entries(module.exports.support).flatMap(([line, { codename }]) =>
		codename ? [[codename.toLowerCase(), line]] : [],
	),
);

/**
 * A version or the start of one, such as `v16`, `16.0` or `16.0.0`, with the
 * major and minor captured. A full version can have a pre-release or build,
 * like `process.version` does on a nightly build.
 *
 * @example
 * ```js
 * versionPattern.exec('v0.10.48'); // [..., '0', '10']
 * ```
 */
const versionPattern =
	/^v?(\d+)(?:\.(\d+)(?:\.\d+(?:-[\da-z.-]+)?(?:\+[\da-z.-]+)?)?)?$/;

/**
 * Turns any way of writing a release line, such as `'16,0'` or `'gallium'`,
 * into its name, such as `'v16'`.
 *
 * It reads a version or the start of one, with or without its `v` and with
 * dots or commas, and an LTS codename in any case, alone or as
 * `lts/<codename>`. The 0.x lines are named by their minor, like `'v0.10'`.
 * It doesn't check that a numbered line exists, so `'999'` is `'v999'`.
 *
 * @public
 * @example
 * ```js
 * const { lineName } = require('@nodevu/static');
 *
 * lineName('16,0'); // 'v16'
 * lineName('Gallium'); // 'v16'
 * lineName('0.10.48'); // 'v0.10'
 * ```
 *
 * @param {string} name - The release line, written any of those ways.
 * @returns {string} The release line's name.
 * @throws {Error} When `name` isn't a string written one of those ways.
 */
function lineName(name) {
	// name is untyped public input, and String() would quietly read the number
	// 0.10 as the v0.1 line, so anything but a string matches nothing below
	// oxlint-disable-next-line anti-slop/no-runtime-typeof
	const isString = typeof name === 'string';
	const input = isString ? name.trim().toLowerCase().replaceAll(',', '.') : '';

	const line = codenames.get(input.replace(/^lts\//, ''));

	if (line) {
		return line;
	}

	// leading zeros come off the digits as text, since Number() would round a
	// long one
	const [major, minor] = (versionPattern.exec(input) ?? [])
		.slice(1)
		.map((digits) => digits?.replace(/^0+(?=\d)/, ''));

	if (major !== undefined && major !== '0') {
		return `v${major}`;
	}

	// the 0.x lines are named by their minor, like v0.10
	if (major !== undefined && minor !== undefined) {
		return `v0.${minor}`;
	}

	throw new Error(`Unknown release line: ${JSON.stringify(name)}`);
}

module.exports.lineName = lineName;
