# @schuchard/schematics-core

Use these utilities to write and test Angular schematics. The library ships CommonJS code and TypeScript declarations.

## Install

Use the row that matches the target workspace. Keep the DevKit and Angular schematics packages on the same version. Use RxJS 7.8.2 and install Node types for TypeScript development.

| Angular | DevKit and @schematics/angular tested | TypeScript | Supported Node lines |
| --- | --- | --- | --- |
| 21.2.28 | 21.2.34 | 5.9.3 | 22.22.3+, 24.15+ |
| 22.3.4 | 22.3.2 | 6.0.3 | 22.22.3+, 24.15+, 26.x |

For Angular 21, use this command after publication.

```sh
npm install -D @schuchard/schematics-core@1 @angular-devkit/core@21.2.34 @angular-devkit/schematics@21.2.34 @schematics/angular@21.2.34 typescript@5.9.3 rxjs@7.8.2 @types/node@22
```

For Angular 22, use this command after publication.

```sh
npm install -D @schuchard/schematics-core@1 @angular-devkit/core@22.3.2 @angular-devkit/schematics@22.3.2 @schematics/angular@22.3.2 typescript@6.0.3 rxjs@7.8.2 @types/node@22
```

For a local test, replace `@schuchard/schematics-core@1` with the path to the packed .tgz file.
If you distribute a schematic, declare core as a runtime dependency and declare the matching peers in your package.
npm cannot express the relationship between the Angular and TypeScript versions. Use a complete row and check [Angular compatibility](https://angular.dev/reference/versions).

## Example

```ts
import { determineProject, getWorkspaceTree } from '@schuchard/schematics-core';

async function example() {
  const tree = await getWorkspaceTree({ appName: 'shop' });
  const { projectSourceRoot } = await determineProject(tree, 'shop');
  return projectSourceRoot; // projects/shop/src
}
```

## Migration from 0.4.2

- Upgrade the consuming workspace first. Angular 8 and 12 are outside the support matrix. Existing 0.4.x ranges stay on the legacy line. Do not force a compiler override.
- Install the peer dependencies above. Remove obsolete pins and check `npm ls typescript @angular-devkit/schematics`. Core and TSQuery must resolve the same TypeScript module as the consumer.
- Import from the package root. All previous root names remain. The root now includes `astQuery`, `getDecoratorsQuery` and `IDecoratorQueries`.
- Pass the project name when several projects exist. An explicit name takes priority over a legacy default and a sole project. Missing workspaces and unknown projects throw errors. New workspaces omit `defaultProject`.
- Remove calls to `applyLintFix`. It returns a no-op rule because Angular removed TSLint. Run your project's lint command after generation.
- Use `await runSchematic({name, schematicOptions, collectionPath})`. Supply an absolute collection path or a path relative to the working directory. The defaults are `collection.json` and `ng-add`. The tree helpers use the installed Angular schematics version and its file naming defaults.
- Prompt helpers use Inquirer Search. They return the selection directly. The legacy answer key has no effect. Free text in suggest-only mode appears as the first choice. File searches skip symbolic links and dependency directories.
- JSON reads accept comments and trailing commas. Updates serialize the whole document and remove comments. `parseJsonAtPath` still requires a strict JSON object.
- File enumeration now respects nested exclusions and skips symbolic links. Existing-file filters compare full basenames. Registry queries use HTTPS and return `latest` when the request fails.
