# @nodevu/fetchindex

Fetches the [Node.js release index](https://nodejs.org/dist/index.json), the list of every Node.js release, and returns it newest first.

```bash
npm install @nodevu/fetchindex
```

```js
import fetchindex from '@nodevu/fetchindex';

const releases = await fetchindex({
	fetch: globalThis.fetch,
	urls: { index: 'https://nodejs.org/dist/index.json' },
});

releases.at(-1).version; //=> 'v0.1.14'
releases.at(-1).files; //=> ['src']
```

## `fetchindex(options)`

Both options are required. [`@nodevu/opt`](https://nodevu.dev/opt) builds them with the defaults filled in.

- `fetch`: the `fetch` to request the index with. `globalThis.fetch` or undici's both fit.
- `urls.index`: the full URL of the index.

Fulfills with the index as the website publishes it: each release has its `version`, `date`, `files` identifiers, bundled dependency versions (`npm`, `v8`, `uv`, `zlib`, `openssl`), `modules` (the ABI version), `lts` (the codename, or `false`) and `security`. Rejects when the response isn't OK.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/fetchindex](https://nodevu.dev/fetchindex), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
