/**
 * @file Builds the options `@nodevu/core` takes, filling in a default for each one left out.
 *
 * @example
 * ```js
 * import opt from '@nodevu/opt';
 *
 * const options = opt({ now: '2025-10-30' });
 * ```
 */

const { DateTime } = require('luxon');

/**
 * The part of `fetch` `@nodevu/core` uses, which `@nodevu/fetchindex` defines.
 *
 * @public
 * @example
 * ```js
 * import { fetch } from 'undici';
 *
 * const options = opt({ fetch });
 * ```
 *
 * @typedef {import('@nodevu/fetchindex').Fetch} Fetch
 */

/**
 * The options `@nodevu/core` takes: where to fetch the data, the date to work out phases on, and which releases to keep.
 *
 * @public
 * @example
 * ```js
 * const options = opt({
 *   now: '2025-10-30',
 *   urls: { schedule: 'https://example.com/schedule.json' },
 * });
 * ```
 *
 * @typedef {object} Options
 * @property {Fetch} [fetch] The `fetch` implementation to request the
 *   data with. Defaults to `globalThis.fetch`.
 * @property {string | DateTime} [now] An ISO 8601 date to work out each
 *   release line's phase against. Defaults to now.
 * @property {object} [urls] The URLs to fetch the data from. Each defaults to
 *   the one nodejs.org or the nodejs/Release repo publishes.
 * @property {string} [urls.index] The full URL of the release index.
 * @property {string} [urls.schedule] The full URL of the release schedule.
 * @property {readonly string[]} [versions] Only return these releases, such
 *   as `['17.2.0', '16.12.0']`. Defaults to every release. `opt` leaves it
 *   out of what it returns, since only `@nodevu/core` reads it.
 */

/**
 * The options `@nodevu/core` takes, with every one set.
 *
 * @public
 * @example
 * ```js
 * const options = opt();
 * options.urls.index; // 'https://nodejs.org/dist/index.json'
 * ```
 *
 * @typedef {object} ParsedOptions
 * @property {Fetch} fetch The `fetch` implementation to request the data with.
 * @property {string | DateTime} now An ISO 8601 date, or a Luxon `DateTime`.
 * @property {{ index: string, schedule: string }} urls The full URLs of the
 *   release index and release schedule.
 */

// this function allows us to parse user-passed options.
//
// this is particularly useful for tests so we can reduce variables
// and ensure that our test suite is able to be consistent.
/**
 * Builds the options `@nodevu/core` takes, filling in a default for each one
 * left out.
 *
 * @public
 * @example
 * ```js
 * const options = opt({ urls: { index: 'https://example.com/index.json' } });
 *
 * options.urls.index; // 'https://example.com/index.json'
 * options.urls.schedule; // 'https://raw.githubusercontent.com/nodejs/Release/master/schedule.json'
 * ```
 *
 * @param {Options} [inputOptions] - The caller's options.
 * @returns {ParsedOptions} The options, each one set.
 */
function opt(inputOptions) {
	// set up our defaults
	/** @type {ParsedOptions} */
	const result = {
		fetch: globalThis.fetch,
		now: DateTime.now(),
		urls: {
			index: 'https://nodejs.org/dist/index.json',
			schedule:
				'https://raw.githubusercontent.com/nodejs/Release/master/schedule.json',
		},
	};

	if (typeof inputOptions === 'undefined') {
		return result;
	}

	// allow the end-user to replace our fetch implementation with another one they prefer.
	if (inputOptions?.fetch) {
		result.fetch = inputOptions.fetch;
	}

	// allow the end-user to provide a custom DateTime. This is particularly useful for tests.
	if (inputOptions?.now) {
		result.now = inputOptions.now;
	}

	if (inputOptions?.urls?.index) {
		result.urls.index = inputOptions.urls.index;
	}

	if (inputOptions?.urls?.schedule) {
		result.urls.schedule = inputOptions.urls.schedule;
	}

	return result;
}

module.exports = opt;
