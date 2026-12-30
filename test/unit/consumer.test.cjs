const assert = require('node:assert/strict');
const { test } = require('node:test');
const ts = require('typescript');
const { astQuery, findSourceNodes, getDecoratorsQuery } = require('@schuchard/schematics-core');

test('accepts a consumer SourceFile and finds decorators in current TypeScript syntax', () => {
  const text = '@Component({ standalone: true }) class Card { data = {} satisfies object; }';
  const source = ts.createSourceFile('card.ts', text, ts.ScriptTarget.Latest);
  assert.equal(findSourceNodes(source, ts.isClassDeclaration)[0].name.text, 'Card');
  assert.deepEqual(astQuery({ source: Buffer.from(text), queries: getDecoratorsQuery() }), [
    'Component',
  ]);
});
