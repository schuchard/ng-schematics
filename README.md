# ng-schematics

[**@schuchard/schematics-core**](packages/schematics-core) is the maintained library. It helps Angular schematic authors read and update projects, inspect TypeScript, and run tests. The 1.0.0 changes are prepared for release. See the [installation and migration guide](packages/schematics-core/README.md) and [changelog](CHANGELOG.md).

## Support

| Angular | Node.js | TypeScript | RxJS |
| --- | --- | --- | --- |
| 21 | 22 (from 22.22.3), 24 (from 24.15.0) | 5.9 | 7.8.2 |
| 22 | 22 (from 22.22.3), 24 (from 24.15.0), 26 | 6.0 | 7.8.2 |

We test one patch set for each row. See [the consumer test](test/consumer.mjs) for exact pins. Use matching Angular DevKit and schematic versions. We review support when [Angular](https://angular.dev/reference/versions) or [Node.js](https://nodejs.org/en/about/previous-releases) ends support. We do not maintain a second release line for older compilers.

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

## Legacy packages

The npm workspace includes only core. Both old packages still depend on core 0.4.x and Angular 8. Their published versions are unchanged. Do not install them in a current workspace.

- [big-app](packages/big-app) generated two applications, a library and repeated NgModules. Use Angular CLI generators and a project script for repetition.
- [tailwindcss-schematic](packages/tailwindcss-schematic) replaced builders and added custom webpack files. Use Angular's [Tailwind integration](https://angular.dev/guide/tailwind).

See [contributing and release steps](CONTRIBUTING.md), the [maintenance audit](docs/maintenance.md), [security policy](SECURITY.md) and [MIT license](LICENSE).
