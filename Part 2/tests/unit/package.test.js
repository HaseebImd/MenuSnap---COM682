import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, access } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { packageFrontend } from '../../scripts/package-frontend.mjs';

const sample = { mode: 'mock', restaurantId: 'rest-demo', azure: { endpoints: Object.fromEntries(['upload', 'list', 'detail', 'update', 'delete'].map(key => [key, ''])) } };
async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'menusnap-package-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const sourceDir = path.join(root, 'frontend');
  const outputDir = path.join(root, 'dist');
  await mkdir(path.join(sourceDir, 'public'), { recursive: true });
  await writeFile(path.join(sourceDir, 'index.html'), '<h1>MenuSnap</h1>');
  await writeFile(path.join(sourceDir, 'public/config.example.json'), JSON.stringify(sample));
  return { root, sourceDir, outputDir };
}

test('Packaging excludes developer config and hidden files, and replaces stale output', async t => {
  const options = await fixture(t);
  await writeFile(path.join(options.sourceDir, 'public/config.json'), '{"secret":"local-only"}');
  await writeFile(path.join(options.sourceDir, '.env'), 'SECRET=local-only');
  await mkdir(options.outputDir);
  await writeFile(path.join(options.outputDir, 'stale.txt'), 'old');
  await packageFrontend(options);
  assert.equal(await readFile(path.join(options.outputDir, 'index.html'), 'utf8'), '<h1>MenuSnap</h1>');
  assert.deepEqual(JSON.parse(await readFile(path.join(options.outputDir, 'public/config.json'), 'utf8')), sample);
  await assert.rejects(access(path.join(options.outputDir, '.env')));
  await assert.rejects(access(path.join(options.outputDir, 'stale.txt')));
  assert.equal(await readFile(path.join(options.sourceDir, 'public/config.json'), 'utf8'), '{"secret":"local-only"}');
});

test('Explicit Azure configuration is validated and packaged without unrelated properties', async t => {
  const options = await fixture(t);
  const configPath = path.join(options.root, 'azure.json');
  const azure = { ...sample, mode: 'azure', azure: { endpoints: Object.fromEntries(Object.keys(sample.azure.endpoints).map(key => [key, `https://example.test/${key}`])) } };
  await writeFile(configPath, JSON.stringify({ ...azure, unrelatedSecret: 'must-not-copy', azure: { endpoints: { ...azure.azure.endpoints, unrelatedSecret: 'must-not-copy' } } }));
  await packageFrontend({ ...options, configPath });
  assert.deepEqual(JSON.parse(await readFile(path.join(options.outputDir, 'public/config.json'), 'utf8')), azure);
  await writeFile(configPath, JSON.stringify({ ...azure, mode: 'invalid' }));
  await assert.rejects(packageFrontend({ ...options, configPath }), /mode/);
  assert.deepEqual(JSON.parse(await readFile(path.join(options.outputDir, 'public/config.json'), 'utf8')), azure);
});

test('Packaging refuses overlapping source/output directories', async t => {
  const options = await fixture(t);
  await assert.rejects(packageFrontend({ ...options, outputDir: options.sourceDir }), /separate/);
  await assert.rejects(packageFrontend({ ...options, outputDir: options.root }), /separate/);
});
