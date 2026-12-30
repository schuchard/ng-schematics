const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { test } = require('node:test');

// Send Enter only after the async search displays a choice.
async function selectFirst(expression, choice) {
  const child = spawn(
    process.execPath,
    [
      '-e',
      `
    const {prompt} = require('@schuchard/schematics-core');
    (${expression}).then(result => console.log('SELECTED', JSON.stringify(result)));
  `,
    ],
    { timeout: 10000 }
  );
  let output = '';
  let selected = false;
  function onData(chunk) {
    output += chunk;
    if (!selected && output.includes(choice)) {
      selected = true;
      child.stdin.write('\r');
    }
  }
  child.stderr.on('data', onData);
  child.stdout.on('data', onData);
  const [code] = await once(child, 'close');
  assert.equal(code, 0, output);
  return JSON.parse(output.split('SELECTED ').at(-1).trim());
}

test('interactive decorator selection returns the original object', async () => {
  const result = await selectFirst(
    "prompt.autoCompleteDecoratorFiles([{displayString:'ExampleComponent', path:'src/example.ts'}])",
    'ExampleComponent'
  );
  assert.equal(result.path, 'src/example.ts');
});

test('file search can select a specific spec file from an initial search', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
  const { tmpdir } = require('node:os');
  const { join } = require('node:path');
  const root = mkdtempSync(join(tmpdir(), 'd-e-m-o-'));
  const file = join(root, 'demo.spec.ts');
  writeFileSync(file, '');
  try {
    const result = await selectFirst(
      `prompt.queryFileSystem({rootPath:${JSON.stringify(root)}, defaultSearch:'demo', context:{}})`,
      'demo.spec.ts'
    );
    assert.deepEqual(result, { path: file, dir: root, isDir: false, isSpec: true });
  } finally {
    rmSync(root, { recursive: true });
  }
});
