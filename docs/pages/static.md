---
title: '@nodevu/static'
---

# `@nodevu/static`

<!--source_link=static/index.js-->

The offline version of nodevu: the data [`@nodevu/core`](core.md) returns,
and three subsets of it, shipped as JSON. A scheduled build refreshes the data
and a release publishes it, so it can lag behind Node.js releases. Use
`@nodevu/core` when you need it current.

```bash
npm install @nodevu/static
```

The data exports are plain objects, keyed by release line like core's
result:

```js
const { default: data, support } = require('@nodevu/static');

support.v20.codename; //=> 'Iron'
```

[`lineName()`](#staticlinenamename) turns any way of writing a release line
into the name those objects use:

```js
const { lineName, support } = require('@nodevu/static');

lineName('gallium'); //=> 'v16'
support[lineName('16,0')].codename; //=> 'Gallium'
```

## `static.default`

- Type: {Object} Everything [`nodevu()`](core.md#nodevuoptions) returns.
  The largest export.

## `static.releases`

- Type: {Object} The [`releases`](core.md#linereleases) of each release line,
  such as `releases.v17['v17.6.0']`.

## `static.security`

- Type: {Object} The [`security`](core.md#linesecurity) object of each
  release line.

## `static.support`

- Type: {Object} The [`support`](core.md#linesupport) object of each release
  line. A line the release schedule doesn't list has none.

## `static.lineName(name)`

- `name` {string} A release line, written any of these ways:
  - a version or the start of one, with or without its `v`, such as `'16'`,
    `'v16.0.0'` or `'0.10.48'`. A full version can have a pre-release or
    build, like `process.version` on a nightly build.
  - the same with commas for dots, such as `'16,0'` or `'v16,0'`.
  - an LTS codename in any case, such as `'gallium'` or `'Gallium'`, alone or
    as `'lts/gallium'`.
- Returns: {string} The release line's name, such as `'v16'`, or `'v0.10'`
  for the `0.x` lines, which are named by their minor.

Codenames come from [`static.support`](#staticsupport), so a codename newer
than the data isn't known yet. A numbered line isn't checked: `'999'` is
`'v999'`. Surrounding whitespace is ignored.

Throws an {Error} for anything else, including a bare `'0'`, ranges like
`'16.x'` or `'>=16'`, and aliases like `'lts/latest'`, which
[`@nodevu/ranges`](ranges.md) works out.
