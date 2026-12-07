# @nodevu/core

The main module of nodevu. It fetches the [Node.js release index](https://nodejs.org/dist/index.json) and [release schedule](https://github.com/nodejs/Release/blob/main/schedule.json) and merges them into one object keyed by release line: each line's phase, its codename, its newest and oldest LTS and security releases, and every release with its date, bundled dependencies and files.

It needs the network. For the same data as JSON, use [`@nodevu/static`](https://nodevu.dev/static).

```bash
npm install @nodevu/core
```

```js
import core from '@nodevu/core';

const data = await core();

data.v20.support.codename; //=> 'Iron'
data.v20.support.lts.oldest; //=> 'v20.9.0'
data.v20.releases['v20.9.0'].dependencies.npm; //=> '10.1.0'
```

## `core([options])`

Fulfills with an object that has a key per release line, newest first, like `v22`, or `v0.10` for the 0.x lines. Each line has:

- `releases`: every release in the line, newest first, keyed by version. Each one has its `semver` parts, `releaseDate`, `modules.version` (the ABI version), `dependencies` (`npm`, `v8`, `uv`, `zlib`, `openssl`), `files` (the identifiers the index lists and the file names behind each), and `lts`, `alpha` and `security` flags.
- `support`: the line's `codename`, its `lts.newest` and `lts.oldest` releases, and `phases`: the start `dates` of each phase and the `current` one (`alpha`, `start`, `lts`, `maintenance` or `end`). Only on lines the schedule lists or that have ended.
- `security`: `all` of the line's security releases, with the `newest` and `oldest`.

### Options

- `now`: an ISO 8601 date to work out each line's phase against. Defaults to today.
- `versions`: only return these releases, with or without their `v`. Lines with none of them are left out.
- `fetch`: the `fetch` to request the data with. Defaults to `globalThis.fetch`.
- `urls.index` and `urls.schedule`: where to fetch the index and schedule from.

```js
import core from '@nodevu/core';

const data = await core({
	now: '2025-10-30',
	versions: ['22.11.0', '16.12.0'],
});

Object.keys(data); //=> ['v22', 'v16']
data.v22.support.phases.current; //=> 'maintenance'
Object.keys(data.v16.releases); //=> ['v16.12.0']
```

It rejects when `now` isn't a date, when the index has a version semver can't read, or when `versions` names a release the index doesn't have.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/core](https://nodevu.dev/core), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
