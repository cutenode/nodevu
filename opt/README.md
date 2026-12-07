# @nodevu/opt

Builds the options [`@nodevu/core`](https://nodevu.dev/core) takes, filling in a default for each one you leave out. Mostly useful for calling [`@nodevu/fetchindex`](https://nodevu.dev/fetchindex) with core's defaults.

```bash
npm install @nodevu/opt
```

```js
import opt from '@nodevu/opt';

const options = opt({ now: '2025-10-30' });

options.now; //=> '2025-10-30'
options.urls.index; //=> 'https://nodejs.org/dist/index.json'
options.urls.schedule; //=> 'https://raw.githubusercontent.com/nodejs/Release/master/schedule.json'
```

## `opt([options])`

Takes any of core's options and returns them with every one set:

- `fetch`: defaults to `globalThis.fetch`.
- `now`: an ISO 8601 date, or a Luxon `DateTime`. Defaults to now.
- `urls.index` and `urls.schedule`: default to the URLs nodejs.org and the nodejs/Release repo publish.

Core's `versions` option isn't returned, since only core reads it.

Types are in [`types/index.d.ts`](types/index.d.ts). The full API is at [nodevu.dev/opt](https://nodevu.dev/opt), and the rest of nodevu at [cutenode.io/nodevu](https://cutenode.io/nodevu/).
