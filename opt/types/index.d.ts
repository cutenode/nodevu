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
export = opt;
import { DateTime } from 'luxon';
export type Fetch = import('@nodevu/fetchindex').Fetch;
export type Options = {
    /**
     * The `fetch` implementation to request the
     * data with. Defaults to `globalThis.fetch`.
     */
    fetch?: Fetch;
    /**
     * An ISO 8601 date to work out each
     * release line's phase against. Defaults to now.
     */
    now?: string | DateTime;
    /**
     * The URLs to fetch the data from. Each defaults to
     * the one nodejs.org or the nodejs/Release repo publishes.
     */
    urls?: {
        index?: string;
        schedule?: string;
    };
    /**
     * Only return these releases, such
     * as `['17.2.0', '16.12.0']`. Defaults to every release. `opt` leaves it
     * out of what it returns, since only `@nodevu/core` reads it.
     */
    versions?: readonly string[];
};
export type ParsedOptions = {
    /**
     * The `fetch` implementation to request the data with.
     */
    fetch: Fetch;
    /**
     * An ISO 8601 date, or a Luxon `DateTime`.
     */
    now: string | DateTime;
    /**
     * The full URLs of the
     * release index and release schedule.
     */
    urls: {
        index: string;
        schedule: string;
    };
};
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
declare function opt(inputOptions?: Options): ParsedOptions;
