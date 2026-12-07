# @nodevu/aliases

The names of the ranges of Node.js release lines that [`@nodevu/ranges`](https://nodevu.dev/ranges) works out, as an array.

```bash
npm install @nodevu/aliases
```

```js
import aliases from '@nodevu/aliases';

aliases; //=> ['alpha', 'current', 'lts/latest', 'lts/active', 'lts/maintenance', 'eol', 'all']
aliases.includes('lts/active'); //=> true
```

The array is the module's only export. The `Alias` type is the union of its values, for typing a filter before it goes to `@nodevu/ranges`.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/aliases](https://nodevu.dev/aliases), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
