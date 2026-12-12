/**
 * @file The data `@nodevu/core` returns, and subsets of it, shipped as JSON,
 *   with a function that names release lines however they're written.
 *
 * @example
 * ```js
 * const { default: data, support } = require('@nodevu/static');
 * ```
 */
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
declare const _default: import("@nodevu/core").Data;
export default _default;
export declare var releases: Record<string, Record<string, import("@nodevu/core").Release>>;
export declare var security: Record<string, import("@nodevu/core").Security>;
export declare var support: Record<string, import("@nodevu/core").Support>;
export { lineName };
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
declare function lineName(name: string): string;
