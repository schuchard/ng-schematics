# Contributing

Use Node 24.15+ on the 24.x line and npm 11. The development lock targets Angular 22. Keep new work in packages/schematics-core. The archived generators are outside the workspace. Do not bootstrap their old install scripts.

1. Run `npm ci --ignore-scripts` from a clean checkout.
2. Add a regression test under test/unit or test/integration. Test the public entry point. For type changes also extend test/fixture/consumer.ts.
3. Run `npm run lint`, `npm test` and `npm audit`. The test command builds before running the two suites. For short runs, rebuild with `npm run build` before `npm run test:unit` or `npm run test:integration`.
4. Check the packed package as described below. Keep the consumer pins, supported versions and CI matrix aligned. The development install uses the lockfile. The consumer installs intentionally resolve current transitive dependencies as a fresh user install would.

## Prepare a release locally

Start with a clean checkout to exclude old build output. Choose a new prerelease version, for example `1.0.0-rc.2`. Update the changelog, migration guide and support matrix. Update the workspace version and lockfile together.

```sh
npm version 1.0.0-rc.2 --no-git-tag-version -w @schuchard/schematics-core
npm ci --ignore-scripts
npm run lint
npm test
npm audit
npm pack -w @schuchard/schematics-core
archive=./schuchard-schematics-core-1.0.0-rc.2.tgz
tar -tzf "$archive"
shasum -a 512 "$archive"
npm run test:consumer -- 21 "$archive"
npm run test:consumer -- 22 "$archive"
npm run test:sandbox -- 21 "$archive"
npm run test:sandbox -- 22 "$archive"
```

Run both [CLI sandboxes](README.md#angular-cli-sandbox) on Node 24 with npm 11 and Chrome. These runs exercise a consumer schematic in a real application. They do not run the archived Angular 8 generators.

The sandbox uses normal npm peer resolution and checks the installed tree with `npm ls`. The separate consumer test enforces strict peer resolution. Angular 22's optional WebAssembly parser has a peer conflict under strict resolution. Angular 21's generated project overrides dependencies of its CLI and build tools to fix audit findings. These overrides apply only to that temporary application. Review them when updating the CLI. Both sandboxes fail on high or critical audit findings.

Use the same archive on Node 22 and 24 for both Angular versions. On Node 26 run only the Angular 22 consumer. Use the minimum patch levels in the root README. Expect only package metadata, README, license, compiled JavaScript and declarations. Check that the compiler and schematics resolve to the host modules. The legacy defaultProject test can emit a DevKit warning. Review all audit findings.

Once the candidate passes, repeat the steps with the stable version and filename. Compare unpacked contents. Only the version should change. Stop for differences, test failures, unsupported combinations or unresolved high or critical advisories. The workflow has read-only permissions and never publishes.

## Publish only with separate authorization

Confirm that the reviewed commit on master passed CI, that npm identifies an authorized maintainer and that the version is unused. Record the previous latest tag. Use a reviewed archive for each command. For a candidate use `npm publish "$archive" --access public --tag next`. For stable use `npm publish "$archive" --access public --tag candidate` first. Check the registry integrity against the local SHA-512 digest in base64. Download the exact published version with `npm pack @schuchard/schematics-core@1.0.0` in a separate directory and rerun the consumer checks against it.

Only after those checks pass, promote the stable version with `npm dist-tag add @schuchard/schematics-core@1.0.0 latest`. Verify `npm view @schuchard/schematics-core dist-tags`, tag the reviewed commit and attach the changelog to the release. If verification fails, leave latest unchanged. For a regression after promotion, restore the recorded previous latest tag and issue a corrected version. A tag change cannot repair existing lockfiles.
