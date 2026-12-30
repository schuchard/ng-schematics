import { dirname, resolve } from 'node:path';
import { SchematicTestRunner, type UnitTestTree } from '@angular-devkit/schematics/testing';
import type { JsonObject } from '@angular-devkit/core';

const manifest = require.resolve('@schematics/angular/package.json');
const { version, schematics } = require(manifest);

function angularRunner() {
  return new SchematicTestRunner('@schematics/angular', resolve(dirname(manifest), schematics));
}

export async function getWorkspaceTree(opt?: {
  appName?: string;
  workspaceOptions?: Record<string, unknown>;
  appOptions?: Record<string, unknown>;
}): Promise<UnitTestTree> {
  const runner = angularRunner();
  const workspace = await runner.runSchematic('workspace', {
    name: 'workspace',
    newProjectRoot: 'projects',
    version,
    ...opt?.workspaceOptions,
  });
  return runner.runSchematic(
    'application',
    {
      name: opt?.appName || 'bar',
      inlineTemplate: false,
      routing: false,
      skipTests: false,
      skipPackageJson: false,
      ...opt?.appOptions,
    },
    workspace
  );
}

export async function getApplicationTree(opt?: {
  appOptions?: Record<string, unknown>;
  command?: string;
}): Promise<UnitTestTree> {
  return angularRunner().runSchematic(opt?.command || 'ng-new', {
    name: 'foo',
    directory: 'bar',
    version,
    ...opt?.appOptions,
  });
}

export async function runSchematic(opt?: {
  schematicOptions: JsonObject;
  name: string;
  command?: string;
  tree?: UnitTestTree;
  collectionPath?: string;
}): Promise<UnitTestTree> {
  const runner = new SchematicTestRunner(
    opt?.name || 'consumer',
    resolve(opt?.collectionPath || 'collection.json')
  );
  return runner.runSchematic(
    opt?.command || 'ng-add',
    opt?.schematicOptions,
    opt?.tree || (await getWorkspaceTree())
  );
}
