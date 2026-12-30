# ng-schematics

[**@schuchard/schematics-core**](packages/schematics-core) is the maintained library. It helps Angular schematic authors read and update projects, inspect TypeScript, and run tests. The 1.0.0 changes are prepared for release. See the [installation and migration guide](packages/schematics-core/README.md) and [changelog](CHANGELOG.md).

| Package | Version | Monthly downloads | Description |
| --- | --- | --- | --- |
| [tailwindcss-schematic][tcss] | [![npm](https://img.shields.io/npm/v/tailwindcss-schematic.svg)](https://www.npmjs.com/package/tailwindcss-schematic) | [![npm downloads](https://img.shields.io/npm/dm/tailwindcss-schematic?label=downloads%2Fmonth)](https://www.npmjs.com/package/tailwindcss-schematic) | Legacy Tailwind CSS setup for Angular 8 |
| [@schuchard/schematics-core][sc] | [![npm](https://img.shields.io/npm/v/@schuchard/schematics-core.svg)](https://www.npmjs.com/package/@schuchard/schematics-core) | [![npm downloads](https://img.shields.io/npm/dm/@schuchard/schematics-core?label=downloads%2Fmonth)](https://www.npmjs.com/package/@schuchard/schematics-core) | Utilities for Angular schematics |
| [big-app][big-app] | [![npm](https://img.shields.io/npm/v/big-app.svg)](https://www.npmjs.com/package/big-app) | [![npm downloads](https://img.shields.io/npm/dm/big-app?label=downloads%2Fmonth)](https://www.npmjs.com/package/big-app) | Legacy Angular 8 application generator |

## Ecosystem adoption

On December 29, 2026, the [GitHub dependency graph](https://github.com/schuchard/ng-schematics/network/dependents) listed **1,194 dependent repositories** and **10 dependent packages** for `@schuchard/schematics-core`.

The npm download badges above update automatically. They count package requests. One user can make several requests.

## Support

| Angular | Node.js | TypeScript | RxJS |
| --- | --- | --- | --- |
| 21 | 22 (from 22.22.3), 24 (from 24.15.0) | 5.9 | 7.8.2 |
| 22 | 22 (from 22.22.3), 24 (from 24.15.0), 26 | 6.0 | 7.8.2 |

We test one patch set for each row. See [the test versions](test/versions.mjs) for exact pins. Use matching Angular DevKit and schematic versions. We review support when [Angular](https://angular.dev/reference/versions) or [Node.js](https://nodejs.org/en/about/previous-releases) ends support. We do not maintain a second release line for older compilers.

## Local checks

Use Node 24.15 or later on the 24.x line and npm 11. Run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm run lint
npm test
npm pack -w @schuchard/schematics-core
npm run test:consumer -- 21 ./schuchard-schematics-core-1.0.0.tgz
npm run test:consumer -- 22 ./schuchard-schematics-core-1.0.0.tgz
```

The packed consumer checks need npm registry access. Each installs in a temporary directory, compiles a schematic consumer, generates a project, runs a local collection, compiles its component with Angular and reruns the tests.

## Angular CLI sandbox

After packing core, run either command on Node 24 with npm 11 and Google Chrome. Set `CHROME_BIN` to a Chromium executable if Chrome is not in its standard location.

```sh
npm run test:sandbox -- 21 ./schuchard-schematics-core-1.0.0.tgz
npm run test:sandbox -- 22 ./schuchard-schematics-core-1.0.0.tgz --keep
```

Each run creates an app on disk with `ng new`, installs the archive and runs the [welcome schematic](test/sandbox/welcome.cjs) with `ng generate`. It checks the workspace prefix and template, runs a production build and the app tests, then opens the production files in headless Chrome. The test clicks **Welcome back** and checks that Angular updates the heading without browser errors.

The script prints the project directory. Use `--keep` to inspect a successful run or run `npm start` from that directory. Failed runs also keep their files. Each run uses a new temporary directory.

## Legacy packages

The npm workspace includes only core. Both old packages still depend on core 0.4.x and Angular 8. Their published versions are unchanged. Do not install them in a current workspace.

- [big-app](packages/big-app) generated two applications, a library and repeated NgModules. Use Angular CLI generators and a project script for repetition.
- [tailwindcss-schematic](packages/tailwindcss-schematic) replaced builders and added custom webpack files. Use Angular's [Tailwind integration](https://angular.dev/guide/tailwind).

See [contributing and release steps](CONTRIBUTING.md), the [maintenance audit](docs/maintenance.md), [security policy](SECURITY.md) and [MIT license](LICENSE).

[tcss]: packages/tailwindcss-schematic
[sc]: packages/schematics-core
[big-app]: packages/big-app
