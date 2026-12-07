# @nodevu/ranges

Ranges of Node.js versions, like every release of the active LTS lines or every release that's reached end of life, with the newest and oldest release of each. The range names come from [`@nodevu/aliases`](https://nodevu.dev/aliases) and the data from [`@nodevu/core`](https://nodevu.dev/core).

```bash
npm install @nodevu/ranges
```

```js
import ranges from '@nodevu/ranges';

const { eol } = await ranges('eol');

eol.oldest; //=> 'v0.1.14'
eol.versions.at(-1); //=> 'v0.1.14'
```

## `ranges([filter], [options])`

`filter` is one alias or an array of them: `'current'`, `'lts/latest'`, `'lts/active'`, `'lts/maintenance'`, `'eol'`, `'alpha'` or `'all'`. It defaults to `'all'`, which works out every range. An unknown alias throws.

Fulfills with a key per range. Each has `versions`, newest first, with `newest` and `oldest`, and on the LTS ranges `newestLts`, `oldestLts`, `newestSecurity` and `oldestSecurity`. A range with no releases is left out, like `current` between a line going LTS in October and the next one coming out in April.

`options` go to `@nodevu/core`, so `now` or a custom `fetch` work here too.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/ranges](https://nodevu.dev/ranges), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
