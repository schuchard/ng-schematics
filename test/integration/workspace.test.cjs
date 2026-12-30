const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Tree } = require('@angular-devkit/schematics');
const {
  getWorkspaceTree,
  getApplicationTree,
  determineProject,
  getWorkspace,
  getWorkspacePath,
  getProjectConfig,
  getWorkspaceConfig,
  runSchematic,
} = require('@schuchard/schematics-core');

test('discovers a generated project without defaultProject', async () => {
  const tree = await getWorkspaceTree({ appName: 'shop', appOptions: { prefix: 'shop' } });
  const result = await determineProject(tree);
  assert.equal(result.projectName, 'shop');
  assert.equal(result.projectRoot, 'projects/shop');
  assert.equal(result.projectSourceRoot, 'projects/shop/src');
  assert.equal(result.projectConfig.prefix, 'shop');
  assert.ok(result.projectConfig.architect.build);
  assert.equal(result.angularConfig.newProjectRoot, 'projects');
  assert.equal(result.angularConfig.defaultProject, undefined);
  assert.equal(result.angularConfig.projects.shop.root, 'projects/shop');
  assert.equal(getWorkspacePath(tree), '/angular.json');
});

test('ng-new honors the application directory and exposes its workspace', async () => {
  const tree = await getApplicationTree({ appOptions: { directory: 'sample', name: 'hello' } });
  assert.ok(tree.exists('/sample/src/main.ts'));
  assert.equal((await getWorkspace(tree, '/sample')).projects.get('hello').root, '');
});

test('requires an explicit name for ambiguous workspaces and respects legacy defaults', async () => {
  const tree = Tree.empty();
  const projects = { one: { root: 'apps/one' }, two: { root: 'apps/two' } };
  tree.create('/workspace.json', JSON.stringify({ version: 1, projects }));
  await assert.rejects(determineProject(tree), /project name/i);
  assert.equal((await determineProject(tree, 'two')).projectRoot, 'apps/two');
  await assert.rejects(determineProject(tree, 'absent'), /absent/);
  tree.overwrite(
    '/workspace.json',
    JSON.stringify({ version: 1, projects, defaultProject: 'one' })
  );
  assert.equal((await determineProject(tree)).projectName, 'one');
  assert.throws(() => getProjectConfig(tree, 'missing'), /missing/);
  assert.deepEqual(getWorkspaceConfig(tree).projects, projects);
});

test('runs a consumer collection with the supplied options on a generated workspace', async () => {
  const tree = await runSchematic({
    name: 'example',
    collectionPath: require.resolve('../fixture/collection.json'),
    schematicOptions: { prefix: 'custom' },
  });
  assert.equal(getProjectConfig(tree, 'bar').prefix, 'custom');
  assert.equal(tree.readContent('/projects/bar/src/example.txt'), 'custom');
});

test('a test setup schematic can read each project tsconfig and update its test types', async () => {
  const { readJsonInTree, updateJsonInTree } = require('@schuchard/schematics-core');
  const { callRule } = require('@angular-devkit/schematics');
  const { lastValueFrom } = require('rxjs');
  const tree = Tree.empty();
  tree.create(
    'angular.json',
    JSON.stringify({
      version: 1,
      projects: {
        shop: {
          root: 'apps/shop',
          architect: { test: { options: { tsConfig: 'apps/shop/tsconfig.spec.json' } } },
        },
        shared: { root: 'libs/shared' },
      },
    })
  );
  tree.create(
    'apps/shop/tsconfig.spec.json',
    '{ /* test build */ "compilerOptions": { "types": ["node", "jasmine"], }, }'
  );
  for (const project of Object.values(getWorkspaceConfig(tree).projects)) {
    const config = project.architect?.test?.options?.tsConfig;
    if (!config) continue;
    const rule = updateJsonInTree(config, (json) => {
      const types = json.compilerOptions.types.filter((type) => type !== 'jasmine');
      json.compilerOptions.types = [...types, 'jest'];
      return json;
    });
    await lastValueFrom(callRule(rule, tree, {}));
  }
  assert.deepEqual(readJsonInTree(tree, 'apps/shop/tsconfig.spec.json').compilerOptions.types, [
    'node',
    'jest',
  ]);
});
