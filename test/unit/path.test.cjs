const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parsePath } = require('@schuchard/schematics-core');

test('parsePath: should return path info', () => {
  assert.deepEqual(parsePath(''), { dirname: '', path: '', filename: '' });
  assert.deepEqual(parsePath('a'), { dirname: '', path: 'a', filename: 'a' });
  assert.deepEqual(parsePath('a/'), { dirname: '', path: 'a', filename: 'a' });
  assert.deepEqual(parsePath('a/b'), { dirname: 'a', path: 'a/b', filename: 'b' });
  assert.deepEqual(parsePath('/a/b'), { dirname: '/a', path: '/a/b', filename: 'b' });
  assert.deepEqual(parsePath('/a/b/'), { dirname: '/a', path: '/a/b', filename: 'b' });
  assert.deepEqual(parsePath('/a/b/c'), { dirname: '/a/b', path: '/a/b/c', filename: 'c' });
});
