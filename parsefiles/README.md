# @nodevu/parsefiles

Turns a file identifier from a release's `files` in the [Node.js release index](https://nodejs.org/dist/index.json), like `linux-x64` or `win-x64-msi`, into the file names it stands for, plus the platform and architecture.

```bash
npm install @nodevu/parsefiles
```

```js
import parsefiles from '@nodevu/parsefiles';

parsefiles('linux-x64', '22.11.0');
//=> { id: 'linux-x64', files: ['node-v22.11.0-linux-x64.tar.gz', 'node-v22.11.0-linux-x64.tar.xz'], type: 'linux', architecture: 'x64' }

parsefiles('win-x64-msi', '22.11.0').files; //=> ['node-v22.11.0-x64.msi']
```

## `parsefiles(id, version)`

- `id`: an identifier from the index, like `'osx-arm64-tar'`.
- `version`: the release's version without its `v`, like `'22.11.0'`.

Returns an object with the `id`, the `files` under `https://nodejs.org/dist/v<version>/` it stands for, its `type` (`aix`, `headers`, `linux`, `macos`, `source`, `sunos` or `windows`) and its `architecture` (`x86`, `x64`, `arm64`, `armv7l`, `armv6l`, `power` or `z`). `type` and `architecture` are left out when the identifier has none.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/parsefiles](https://nodevu.dev/parsefiles), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
