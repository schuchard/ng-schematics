import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkProductionApp } from './browser.mjs';
import { versionsFor } from './versions.mjs';

const [major, archive, ...flags] = process.argv.slice(2);
assert.ok(
  archive && flags.every((flag) => flag === '--keep'),
  'Usage: npm run test:sandbox -- 21|22 package.tgz [--keep]'
);
const { angular, devkit, typescript } = versionsFor(major);
const root = mkdtempSync(join(tmpdir(), `schematics-ng${major}-`));
const app = join(root, 'sandbox');
const read = (path) => readFileSync(join(app, path), 'utf8');
const run = (cwd, command, ...args) =>
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, NG_CLI_ANALYTICS: 'false', CI: 'true' },
  });
const ng = (...args) => run(app, process.execPath, 'node_modules/@angular/cli/bin/ng.js', ...args);

console.log(`Angular ${angular} on ${process.version}. Sandbox: ${app}`);
run(
  root,
  'npm',
  'exec',
  '--yes',
  '--ignore-scripts',
  `--package=@angular/cli@${devkit}`,
  '--',
  'ng',
  'new',
  'sandbox',
  '--defaults',
  '--skip-install',
  '--skip-git',
  '--package-manager=npm',
  '--style=css',
  '--no-ssr',
  '--ai-config=none'
);
copyFileSync(archive, join(app, 'core.tgz'));
const pkg = JSON.parse(read('package.json'));
for (const name of Object.keys(pkg.dependencies)) {
  if (name.startsWith('@angular/')) pkg.dependencies[name] = angular;
}
Object.assign(pkg.devDependencies, {
  '@angular/cli': devkit,
  '@angular/build': devkit,
  '@angular/compiler-cli': angular,
  '@angular-devkit/core': devkit,
  '@angular-devkit/schematics': devkit,
  '@schematics/angular': devkit,
  '@schuchard/schematics-core': 'file:core.tgz',
  typescript,
});
// Angular 21's CLI and builder pin older tooling. Limit the fixes to this generated app.
if (major === '21') {
  pkg.overrides = {
    '@angular/build': { beasties: '0.5.5', semver: '7.8.6' },
    '@angular/cli': { glob: '15.0.20', minimatch: '11.0.31', semver: '7.8.6', tar: '8.2.3' },
  };
}
writeFileSync(join(app, 'package.json'), JSON.stringify(pkg, null, 2));
// Match ng new's npm resolution. The separate packed consumer test enforces strict peers.
run(app, 'npm', 'install', '--ignore-scripts', '--no-fund', '--no-audit');
run(app, 'npm', 'ls', '@schuchard/schematics-core', '@angular-devkit/schematics', 'typescript');
run(app, 'npm', 'audit', '--audit-level=high');
cpSync('test/sandbox', join(app, 'schematics'), { recursive: true });
ng('generate', './schematics/collection.json:welcome', '--no-interactive');
assert.equal(JSON.parse(read('angular.json')).projects.sandbox.prefix, 'demo');
assert.match(read('src/app/app.html'), /Welcome back/);
ng('build', '--configuration=production', '--no-progress');
ng('test', '--watch=false');
await checkProductionApp(join(app, 'dist/sandbox/browser'));
if (flags.includes('--keep')) console.log(`Kept sandbox: ${app}`);
else rmSync(root, { recursive: true });
