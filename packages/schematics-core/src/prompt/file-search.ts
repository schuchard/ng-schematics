import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { SchematicContext } from '@angular-devkit/schematics';
import * as fuzzy from 'fuzzy';

export interface IQueryFileSystem {
  isDir: boolean;
  dir: string;
  isSpec: boolean;
  path: string;
}

export async function queryFileSystem({
  context,
  defaultSearch = '',
  rootPath = 'src',
}: {
  context: SchematicContext;
  defaultSearch?: string;
  rootPath?: string;
}): Promise<IQueryFileSystem> {
  const { default: search } = await import('@inquirer/search');
  const choices: string[] = [];
  function visit(dir: string) {
    choices.push(dir);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) choices.push(path);
    }
  }
  visit(rootPath);
  const path = await search<string>({
    message: 'Select a target directory or spec file:',
    initialValue: defaultSearch,
    source: (term = '') => {
      const matches = fuzzy.simpleFilter(term, choices);
      // Show exact substrings before fuzzy matches in parent directories.
      return matches.sort((a, b) => Number(b.includes(term)) - Number(a.includes(term)));
    },
  });
  if (!path) {
    context.logger.error('Must select a directory or file');
    throw new Error('No selection');
  }
  const isSpec = path.endsWith('.spec.ts');
  return { path, isSpec, isDir: !isSpec, dir: dirname(path) };
}
