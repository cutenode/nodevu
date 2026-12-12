/**
 * @file Keeps only the releases a caller asked `@nodevu/core` for.
 *
 * @example
 * ```js
 * const filterVersions = require('./util/prod/filter');
 *
 * const filtered = filterVersions(data, ['17.2.0', '16.12.0']);
 * ```
 */
export = filterVersions;
/**
 * Keeps only the given releases in `data`, in the order core lists them. A
 * release line with none of them is left out, and a line that stays keeps
 * its `support` and `security`, since those describe the whole line. Throws
 * when `versions` isn't an array, or has a version `data` doesn't.
 *
 * @public
 * @example
 * ```js
 * const filtered = filterVersions(data, ['17.2.0', 'v16.12.0']);
 *
 * Object.keys(filtered); // ['v17', 'v16']
 * Object.keys(filtered.v16.releases); // ['v16.12.0']
 * ```
 *
 * @param {import('../../index').Data} data - What core built from the index.
 * @param {readonly string[]} versions - The versions to keep, with or without
 *   their `v`, such as `'17.2.0'` or `'v17.2.0'`.
 * @returns {import('../../index').Data} The release lines that have any of
 *   the versions, each holding only those releases.
 * @throws {Error} When `versions` isn't an array, or has a version `data`
 *   doesn't.
 */
declare function filterVersions(data: import('../../index').Data, versions: readonly string[]): import('../../index').Data;
