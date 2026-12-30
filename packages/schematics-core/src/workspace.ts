import type { Tree, SchematicContext, Rule } from '@angular-devkit/schematics';
import { workspaces } from '@angular-devkit/core';
import { parsePath } from './path';
import { serializeJson, readJsonInTree } from './json';

export interface ProjectOptions {
  projectName: string;
  projectRoot: string;
  projectSourceRoot: string;
  projectConfig: Record<string, any>;
  angularConfig: Record<string, any>;
}

export function updateWorkspaceInTree<T = any, O = T>(
  callback: (json: T, context: SchematicContext) => O
): Rule {
  return (host: Tree, context: SchematicContext): Tree => {
    const path = getWorkspacePath(host);
    host.overwrite(path, serializeJson(callback(readJsonInTree(host, path), context)));
    return host;
  };
}

export function getProjectConfig(host: Tree, name: string): any {
  const workspaceJson = readJsonInTree(host, getWorkspacePath(host));
  const projectConfig = workspaceJson?.projects[name];
  if (!projectConfig) {
    throw new Error(`Cannot find project '${name}'`);
  } else {
    return projectConfig;
  }
}

export function getWorkspaceConfig(host: Tree): any {
  const workspaceJson = readJsonInTree(host, getWorkspacePath(host));
  if (!workspaceJson) {
    throw new Error(`Cannot find workspace config (angular.json)`);
  } else {
    return workspaceJson;
  }
}

function createHost(tree: Tree): workspaces.WorkspaceHost {
  return {
    async readFile(path: string): Promise<string> {
      const data = tree.read(path);
      if (!data) {
        throw new Error('File not found.');
      }

      return data.toString('utf8');
    },
    async writeFile(path: string, data: string): Promise<void> {
      return tree.overwrite(path, data);
    },
    async isDirectory(path: string): Promise<boolean> {
      // approximate a directory check
      return !tree.exists(path) && tree.getDir(path).subfiles.length > 0;
    },
    async isFile(path: string): Promise<boolean> {
      return tree.exists(path);
    },
  };
}

export function getWorkspacePath(host: Tree) {
  const possibleFiles = ['/workspace.json', '/angular.json', '/.angular.json'];
  const file = possibleFiles.find((path) => host.exists(path));
  if (!file) throw new Error('Cannot find workspace config (angular.json)');
  return file;
}

export async function getWorkspace(
  tree: Tree,
  path = getWorkspacePath(tree)
): Promise<workspaces.WorkspaceDefinition> {
  const host = createHost(tree);

  const { workspace } = await workspaces.readWorkspace(path, host, workspaces.WorkspaceFormat.JSON);

  return workspace;
}

export async function determineProject(tree: Tree, projectName?: string): Promise<ProjectOptions> {
  const ws = await getWorkspace(tree);

  const defaultName = ws.extensions.defaultProject;
  const name =
    projectName ||
    (typeof defaultName === 'string' && defaultName) ||
    (ws.projects.size === 1 && [...ws.projects.keys()][0]);
  if (!name) throw new Error('Specify a project name when the workspace has no single project');

  const project = ws.projects.get(name);
  if (!project) throw new Error(`Cannot find project '${name}'`);

  return {
    projectName: name,
    projectRoot: parsePath(project.root).path,
    projectSourceRoot: parsePath(project.sourceRoot || '').path,
    projectConfig: getProjectConfig(tree, name),
    angularConfig: getWorkspaceConfig(tree),
  };
}
