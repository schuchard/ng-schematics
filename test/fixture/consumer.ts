import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import * as ts from 'typescript';
import type { Tree } from '@angular-devkit/schematics';
import { lastValueFrom } from 'rxjs';
import {
  astQuery,
  findSourceNodes,
  getDecoratorsQuery,
  getProjectConfig,
  getWorkspaceTree,
  runSchematic,
  addPackageJsonDep,
  NodeDependencyType,
  readJsonInTree,
} from '@schuchard/schematics-core';

async function main() {
  const fromCore = createRequire(require.resolve('@schuchard/schematics-core'));
  const fromQuery = createRequire(fromCore.resolve('@phenomnomnominal/tsquery'));
  assert.equal(fromCore.resolve('typescript'), require.resolve('typescript'));
  assert.equal(fromQuery.resolve('typescript'), require.resolve('typescript'));
  assert.equal(
    fromCore.resolve('@angular-devkit/schematics'),
    require.resolve('@angular-devkit/schematics')
  );

  const input = await getWorkspaceTree({
    appName: 'shop',
    appOptions: { inlineTemplate: true, inlineStyle: true },
  });
  const output: Tree = await runSchematic({
    name: 'consumer',
    collectionPath: require.resolve('./collection.json'),
    tree: input,
    schematicOptions: { project: 'shop', prefix: 'demo' },
  });
  assert.equal(getProjectConfig(output, 'shop').prefix, 'demo');
  assert.equal(output.readText('projects/shop/src/example.txt'), 'demo');
  await lastValueFrom(
    addPackageJsonDep(output, NodeDependencyType.Dev, [{ name: 'example', version: '1.0.0' }])
  );
  assert.equal(readJsonInTree(output, 'package.json').devDependencies.example, '1.0.0');

  const source = output.read('projects/shop/src/app/app.ts');
  assert.ok(source);
  const file = ts.createSourceFile('app.ts', source.toString(), ts.ScriptTarget.Latest);
  assert.equal(
    findSourceNodes(file, ts.isClassDeclaration)[0].kind,
    ts.SyntaxKind.ClassDeclaration
  );
  assert.deepEqual(astQuery({ source, queries: getDecoratorsQuery() }), ['Component']);
  writeFileSync('fixture/app.ts', source);
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
