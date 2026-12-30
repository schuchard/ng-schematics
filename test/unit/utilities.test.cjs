const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Tree, callRule } = require('@angular-devkit/schematics');
const { lastValueFrom, toArray } = require('rxjs');
const core = require('@schuchard/schematics-core');

test('preserves every 0.4.2 root and prompt export', () => {
  for (const key of [
    'serializeJson',
    'parseJsonAtPath',
    'readJsonInTree',
    'updateJsonInTree',
    'mergeJson',
    'mergeCustomizer',
    'mergeJsonTree',
    'mergePackageJson',
    'addPackageJsonDep',
    'getLatestNodeVersion',
    'parsePath',
    'updateWorkspaceInTree',
    'getProjectConfig',
    'getWorkspaceConfig',
    'getWorkspacePath',
    'getWorkspace',
    'determineProject',
    'filterExistingPath',
    'findSourceNodes',
    'createOrUpdate',
    'getAllFilePaths',
    'applyLintFix',
    'getWorkspaceTree',
    'getApplicationTree',
    'runSchematic',
  ])
    assert.equal(typeof core[key], 'function', key);
  assert.equal(core.PkgJson.Path, '/package.json');
  assert.equal(core.NodeDependencyType.Peer, 'peerDependencies');
  for (const key of [
    'autoCompleteDecoratorFiles',
    'autoCompletePrompt',
    'fuzzySearch',
    'queryFileSystem',
  ]) {
    assert.equal(typeof core.prompt[key], 'function', key);
  }
});

test('allows comments in readJsonInTree and enforces strict object parsing in parseJsonAtPath', () => {
  const tree = Tree.empty();
  core.createOrUpdate(tree, '/a.json', '{// comment\n"url":"https://example.com"}');
  assert.equal(core.readJsonInTree(tree, '/a.json').url, 'https://example.com');
  assert.throws(() => core.parseJsonAtPath(tree, '/a.json'));
  core.createOrUpdate(tree, '/a.json', '[]');
  assert.throws(() => core.parseJsonAtPath(tree, '/a.json'), /object/);
  assert.throws(() => core.readJsonInTree(tree, '/missing'), /missing/);
  core.createOrUpdate(tree, '/a.json', '{');
  assert.throws(() => core.readJsonInTree(tree, '/a.json'), /a.json/);
});

test('creates and updates JSON and preserves nested arrays during merge', async () => {
  const tree = Tree.empty();
  const increment = core.updateJsonInTree('/a.json', ({ n = 0 }) => ({ n: n + 1 }));
  await lastValueFrom(callRule(increment, tree, {}));
  await lastValueFrom(callRule(increment, tree, {}));
  assert.equal(tree.readText('/a.json'), '{\n  "n": 2\n}\n');
  core.mergeJsonTree(
    tree,
    '/a.json',
    { build: { styles: ['a'], optimize: true } },
    { build: { styles: ['b'] } }
  );
  assert.deepEqual(tree.readJson('/a.json'), { build: { styles: ['a', 'b'], optimize: true } });
});

test('adds explicit dependencies in sequence without replacing existing entries', async () => {
  const tree = Tree.empty();
  tree.create('/package.json', '{"devDependencies":{"existing":"1"}}');
  const results = await lastValueFrom(
    core
      .addPackageJsonDep(tree, core.NodeDependencyType.Dev, [
        { name: 'a', version: '2' },
        { name: '@scope/b', version: '3' },
      ])
      .pipe(toArray())
  );
  assert.equal(results.length, 2);
  assert.deepEqual(tree.readJson('/package.json').devDependencies, {
    existing: '1',
    a: '2',
    '@scope/b': '3',
  });
});

test('uses an HTTPS registry URL for scoped names and falls back on failure', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ version: '2.1.0' }));
  assert.deepEqual(await core.getLatestNodeVersion('@scope/pkg'), {
    name: '@scope/pkg',
    version: '2.1.0',
  });
  assert.equal(
    fetch.mock.calls[0].arguments[0],
    'https://registry.npmjs.org/%40scope%2Fpkg/latest'
  );
  fetch.mock.mockImplementation(async () => {
    throw new Error('offline');
  });
  assert.deepEqual(await core.getLatestNodeVersion('example'), {
    name: 'example',
    version: 'latest',
  });
});

test('matches display strings and keeps the original choice', async () => {
  const card = { displayString: 'CardComponent' };
  const search = core.prompt.fuzzySearch({ choices: [card, { displayString: 'PricePipe' }] });
  assert.deepEqual(await search('crd'), [
    { name: 'CardComponent', short: 'CardComponent', value: card },
  ]);
});

test('legacy lint rule preserves a tree unchanged', async () => {
  const tree = Tree.empty();
  tree.create('/app.ts', 'let  x = 42');
  const result = await lastValueFrom(callRule(core.applyLintFix(), tree, {}));
  assert.equal(result.readText('/app.ts'), 'let  x = 42');
});

test('file filter keeps files with a similar suffix', async () => {
  const tree = Tree.empty();
  tree.create('/app.ts', 'existing');
  const input = Tree.empty();
  input.create('/app.ts', 'new');
  input.create('/my-app.ts', 'other');
  const filtered = await lastValueFrom(
    callRule(core.filterExistingPath(tree, 'app.ts'), input, {})
  );
  assert.equal(filtered.exists('/app.ts'), false);
  assert.equal(filtered.readText('/my-app.ts'), 'other');
});

test('file listing applies exclusions recursively', () => {
  const { join } = require('node:path');
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs');
  const { tmpdir } = require('node:os');
  const root = mkdtempSync(join(tmpdir(), 'listing-'));
  try {
    mkdirSync(join(root, 'src', 'skip'), { recursive: true });
    const file = join(root, 'src', 'demo.ts');
    writeFileSync(file, '');
    writeFileSync(join(root, 'src', 'skip', 'excluded.ts'), '');
    assert.deepEqual(
      core.getAllFilePaths({ nodePath: root, excludePath: (path) => path.endsWith('skip') }),
      [file]
    );
  } finally {
    rmSync(root, { recursive: true });
  }
});
