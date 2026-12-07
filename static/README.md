# @nodevu/static

The data [`@nodevu/core`](https://nodevu.dev/core) returns, shipped as JSON so nothing is fetched. A nightly build picks up new releases, and each release of this package ships the data it had, so it can run a little behind. It also names release lines however they're written.

```bash
npm install @nodevu/static
```

```js
const { default: data, support, lineName } = require('@nodevu/static');

data.v16.security.newest; //=> 'v16.20.2'
support.v20.codename; //=> 'Iron'
lineName('gallium'); //=> 'v16'
```

## Exports

- `default`: everything `@nodevu/core` returns, keyed by release line.
- `releases`: the releases of each line.
- `security`: the security releases of each line.
- `support`: the codename, LTS releases and phases of each line the schedule lists.
- `lineName(name)`: the name a release line has in those objects, like `'v16'` or `'v0.10'`, from a version or the start of one (`'16'`, `'v16.0.0'`, `'16,0'`) or an LTS codename in any case (`'Gallium'`, `'lts/gallium'`). Throws on anything else.

The JSON files behind the first four can also be loaded on their own, like `require('@nodevu/static/data/support.json')`.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/static](https://nodevu.dev/static), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
