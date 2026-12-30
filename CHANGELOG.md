# Changelog

## @schuchard/schematics-core 1.0.0 (unreleased)

### Breaking changes

- Support Angular 21 and 22 with the Node, TypeScript and RxJS versions in the [migration guide](packages/schematics-core/README.md). Install DevKit, Angular schematics, RxJS and TypeScript as peers. Older versions remain on 0.4.x.
- Retain `applyLintFix` as a deprecated no-op. Run lint separately after generation.
- Generate current Angular workspaces. Pass an explicit project name in ambiguous workspaces. Missing workspace files now produce an error. Relative collection paths resolve from the working directory.
- Replace the legacy Inquirer plugins. Prompt selection returns the selected value. File enumeration skips symlinks and applies exclusions recursively.

### Fixes and additions

- Resolve [#88](https://github.com/schuchard/ng-schematics/issues/88) for supported compilers. TSQuery 6 and the host share TypeScript. Syntax traversal works when parent pointers are absent.
- Export decorator queries from the package root. Preserve the 0.4.2 root exports.
- Use DevKit for JSON with comments and trailing commas. Keep strict object parsing separate.
- Preserve similarly named files during filtering. Use HTTPS, a timeout and an offline fallback for registry lookups.
- Replace the Angular 8 sandboxes, Lerna and Yarn with a locked npm workspace and packed consumer tests in GitHub Actions. Keep a single Node 24 test job while CircleCI remains connected.

No release changes to big-app or tailwindcss-schematic.
