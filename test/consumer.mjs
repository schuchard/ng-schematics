import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

const [, , major, archive] = process.argv;
const versions = {
  21: ['21.2.28', '21.2.34', '5.9.3'],
  22: ['22.3.4', '22.3.2', '6.0.3'],
};
assert.ok(
  Object.hasOwn(versions, major) && archive,
  'Usage: npm run test:consumer -- 21|22 package.tgz'
);
const [angular, devkit, typescript] = versions[major];
const cwd = mkdtempSync(resolve(tmpdir(), 'schematics-consumer-'));
console.log({ cwd, angular, devkit, typescript, node: process.version });
const run = (cmd, args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
cpSync('test/fixture', resolve(cwd, 'fixture'), { recursive: true });
cpSync('test/unit', resolve(cwd, 'unit'), { recursive: true });
cpSync('test/integration', resolve(cwd, 'integration'), { recursive: true });
writeFileSync(
  resolve(cwd, 'package.json'),
  JSON.stringify({
    private: true,
    dependencies: {
      '@schuchard/schematics-core': `file:${resolve(archive)}`,
      '@angular-devkit/core': devkit,
      '@angular-devkit/schematics': devkit,
      '@schematics/angular': devkit,
      '@angular/core': angular,
      '@angular/compiler': angular,
      '@angular/compiler-cli': angular,
      '@angular/common': angular,
      '@angular/router': angular,
      '@angular/platform-browser': angular,
      '@types/node': '22.20.8',
      rxjs: '7.8.2',
      typescript,
    },
  })
);
run('npm', ['install', '--ignore-scripts', '--strict-peer-deps', '--no-fund', '--no-audit']);
run('npm', ['ls', 'typescript', '@angular-devkit/schematics']);
const installed = JSON.parse(
  readFileSync(resolve(cwd, 'node_modules/@schuchard/schematics-core/package.json'), 'utf8')
);
assert.equal(
  installed.version,
  JSON.parse(readFileSync('packages/schematics-core/package.json', 'utf8')).version
);
assert.equal(
  readFileSync(resolve(cwd, 'node_modules/@schuchard/schematics-core/LICENSE'), 'utf8'),
  readFileSync('LICENSE', 'utf8')
);
run('npm', ['audit', '--audit-level=high']);
run(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'fixture/tsconfig.json']);
run(process.execPath, ['fixture/consumer.js']);
run('node_modules/.bin/ngc', ['-p', 'fixture/tsconfig.app.json']);
assert.match(readFileSync(resolve(cwd, 'fixture/app.js'), 'utf8'), /ɵɵdefineComponent/);
run(process.execPath, ['--test', 'unit/*.test.cjs', 'integration/*.test.cjs']);
rmSync(cwd, { recursive: true });
