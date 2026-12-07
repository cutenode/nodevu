# @nodevu/newest

The newest LTS or security release of a Node.js release line, from [`@nodevu/core`](https://nodevu.dev/core)'s data.

```bash
npm install @nodevu/newest
```

```js
import { lts, security } from '@nodevu/newest';

await lts('v16'); //=> 'v16.20.2'
await security('v16'); //=> 'v16.20.2'
await lts('v25'); //=> undefined
```

## API

- `lts(name, [options])`: the newest LTS release of the line.
- `security(name, [options])`: the newest security release of the line.
- `newest(name, type, [options])`: either one, with `type` set to `'lts'` or `'security'`.

`name` is a release line, like `'v16'` or `'v0.10'`. Each one fetches fresh data and fulfills with the version, with its `v`, or `undefined` when the line has no such release or doesn't exist. `options` go to `@nodevu/core`, so `now` or a custom `fetch` work here too.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/newest](https://nodevu.dev/newest), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
