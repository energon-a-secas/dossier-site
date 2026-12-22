import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'reports/compare');
const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));

// _config.yml keeps every .md out of the published site, so the example's
// Markdown column answered 404 in production while it worked on localhost.
test('every file the example comparison fetches is one the published site serves', () => {
  for (const column of index.columns) {
    const served = column.served || column.file;
    assert.doesNotMatch(served, /\.(md|markdown|mkd|mkdn|mkdown)$/, `${served} is excluded by _config.yml`);
    assert.ok(fs.existsSync(path.join(dir, served)), `${served} is missing`);
  }
});

test('a served copy is identical to the file it stands for', () => {
  for (const column of index.columns.filter((c) => c.served)) {
    assert.equal(fs.readFileSync(path.join(dir, column.served), 'utf8'), fs.readFileSync(path.join(dir, column.file), 'utf8'));
  }
});
