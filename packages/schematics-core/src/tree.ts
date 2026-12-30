import {
  type Tree,
  filter,
  noop,
  type Rule,
  type SchematicContext,
} from '@angular-devkit/schematics';
import * as path from 'node:path';
import * as ts from 'typescript';
import * as fs from 'node:fs';

/**
 * Don't add file at `path` if it already exists.
 */
export function filterExistingPath(tree: Tree, filePath: string, context?: SchematicContext): Rule {
  return tree.exists(filePath)
    ? filter((schematicPath) => {
        const filename = path.basename(filePath);
        const fileExists = path.basename(schematicPath) === filename;

        if (fileExists && context) {
          context.logger.warn(`Not adding ${filename}. File exists at ${filePath}`);
        }

        return !fileExists;
      })
    : noop();
}

/**
 * Return the first matching node, or all visited nodes when none match.
 */
export function findSourceNodes(
  sourceFile: ts.SourceFile,
  filter: (node: ts.Node) => boolean,
  debug = false
): ts.Node[] {
  const nodes: ts.Node[] = [sourceFile];
  let result: ts.Node[] = [];

  while (nodes.length > 0) {
    const node = nodes.shift();

    if (node) {
      result.push(node);

      if (debug) {
        console.log(`kind:${node.kind}, syntaxKind: ${ts.SyntaxKind[node.kind]}`);
      }
      if (filter(node)) {
        result = [node];
        break;
      }

      nodes.unshift(...node.getChildren(sourceFile));
    }
  }

  return result;
}

/**
 * Update file, creating it if doesn't exist
 */
export function createOrUpdate(host: Tree, path: string, content: string) {
  if (host.exists(path)) {
    host.overwrite(path, content);
  } else {
    host.create(path, content);
  }
}

/**
 * Get a list of all file paths
 */
export function getAllFilePaths({
  nodePath = '.',
  excludePath = (nodePath) => ['node_modules', 'dist', 'e2e'].includes(path.basename(nodePath)),
}: {
  nodePath?: string;
  excludePath?: (nodePath: string) => boolean;
}): string[] {
  if (excludePath(nodePath)) return [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(nodePath, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries.flatMap((entry) => {
    const child = path.join(nodePath, entry.name);
    if (entry.isDirectory()) return getAllFilePaths({ nodePath: child, excludePath });
    return entry.isFile() && !excludePath(child) ? [child] : [];
  });
}
