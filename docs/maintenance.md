# Maintenance review for issue 93

## Baseline

The release commit `10d1f8a` and the published 0.4.2 archive match. The root package has declared MIT since the initial commit `a4e7ca1`. The three package manifests and the published core metadata also declare MIT. The only other human contribution in the release history changed a repository link. The license text records that existing license and credits contributors.

The old AVA tests covered seven path inputs and five project properties. The new Node tests preserve that coverage, check every public runtime name, run a local collection and exercise the packaged declarations. The old default-project assertion now has a separate legacy fixture.

| API group | Public surface from 0.4.2 |
| --- | --- |
| JSON | serializeJson, parseJsonAtPath, readJsonInTree, updateJsonInTree, mergeJson, mergeCustomizer, mergeJsonTree, mergePackageJson, addPackageJsonDep, PackageJsonDep |
| Registry | getLatestNodeVersion, PkgJson, NodeDependencyType, NodePackage |
| Projects | getWorkspace, getWorkspacePath, getWorkspaceConfig, getProjectConfig, updateWorkspaceInTree, determineProject, ProjectOptions |
| Paths and trees | parsePath, Location, filterExistingPath, findSourceNodes, createOrUpdate, getAllFilePaths |
| Rules and testing | applyLintFix, getWorkspaceTree, getApplicationTree, runSchematic |
| prompt namespace | fuzzySearch, autoCompletePrompt, autoCompleteDecoratorFiles, queryFileSystem, IFuzzySearch, IMapAstQuery, IQueryFileSystem, InquirerSearchSource |

The old build did not ship its TSQuery source file. Version 1 exports its query functions and interface. It uses TSQuery 6.2.0, Inquirer Search, fuzzy and lodash. It uses the host's Angular DevKit, Angular schematics, TypeScript and RxJS. DevKit reads JSON with comments. Node handles ANSI removal and HTTPS. This removes the old prompt plugins and the direct strip-json-comments dependency.

## Reproduce issue 88

In an empty temporary directory use npm 11. Do not use these historical dependencies for a new application.

```sh
npm init -y
npm install --ignore-scripts @schuchard/schematics-core@0.4.2 @angular-devkit/schematics@12.2.18 typescript@4.3.5
npm ls typescript
cat > consumer.ts <<'TS'
import { findSourceNodes } from '@schuchard/schematics-core';
import * as ts from 'typescript';
const source = ts.createSourceFile('test.ts', 'class Example {}', ts.ScriptTarget.Latest);
findSourceNodes(source, ts.isClassDeclaration);
TS
node node_modules/typescript/bin/tsc --noEmit --skipLibCheck --target es2018 --module commonjs consumer.ts
```

TypeScript reports TS2345. The host supplies 4.3.5 but core and TSQuery 4.0.0 use 3.7.7. Their SourceFile types disagree. Upgrading TSQuery alone leaves the private compiler in place. Version 1 uses a peer compiler and tests module identity and syntax traversal with both supported TypeScript versions. The package does not add Angular 12 support.

## Consumer coverage

- The published @briebug/jest-schematic 6.0.0 uses getWorkspaceConfig and readJsonInTree to locate projects and edit test compiler settings. A fixture exercises this pattern with a commented config and a second project without a test target. The original generator requires DevKit 10, RxJS 6 and core ^0.4.0. The fixture does not certify the generator itself.
- The Tailwind generator selects a project, updates dependencies, merges styles and filters existing files. Tests cover these operations without replacing the modern Angular builder. The big-app generator relies on old NgModule defaults. The generated workspace, ng-new and custom ng-add tests cover its relevant setup operations.
- Both published generators use ^0.4.2. A 1.0.0 release keeps those ranges unchanged. See the migration notes in each package directory. The old sandbox sources are available at commit `10d1f8a`.

## Dependency review on 2026-12-29

GitHub reported 621 open Dependabot alerts at the baseline. The two sandbox manifests and locks accounted for 520, the root Yarn lock for 99 and the core manifest for two. These counts include repeated advisories across files. The core findings were [GHSA-r5fr-rjxr-66jc](https://github.com/advisories/GHSA-r5fr-rjxr-66jc) and [GHSA-xxjr-mmjv-4gpg](https://github.com/advisories/GHSA-xxjr-mmjv-4gpg) in lodash. Core now pins 4.18.1. The old compiler reproduction reported 11 affected packages via npm audit.

All 19 open dependency PRs targeted retired inputs on master. Verify that those inputs have gone from the default branch before closing any PR. No remote review actions are part of local release preparation.

| PRs | Dependency | Disposition after merge |
| --- | --- | --- |
| #69, #70 | async | Sandbox removed |
| #71, #72 | eventsource | Sandbox removed |
| #73, #74 | @angular/core | Generated fixtures use Angular 21 and 22 |
| #75, #76 | jszip | Sandbox removed |
| #77, #78, #79 | decode-uri-component | Old locks replaced |
| #80, #81, #82 | qs | Old locks replaced |
| #83, #84 | express | Sandbox removed |
| #85, #86, #87 | json5 | Old locks replaced |

Suggested closure note after merge

> Superseded by the core modernization in #93. The affected Yarn lock or Angular 8 sandbox is no longer present. The replacement npm workspace and packed Angular consumers have separate audit checks.

Review the next default-branch alert scan separately. A clean local audit only covers the resolved dependencies in that install.
