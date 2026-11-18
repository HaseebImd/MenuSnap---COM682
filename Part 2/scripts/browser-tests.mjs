import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const page = process.argv[process.argv.indexOf('--page') + 1];
if (!process.argv.includes('--page') || !page || page.startsWith('--')) {
  console.error('Usage: npm run test:browser -- --page <Orca browser page ID>\nOpen a separate local MenuSnap browser tab for this test run.');
  process.exit(1);
}
const executable = process.env.ORCA_CLI_COMMAND || (process.env.ORCA_DEV_REPO_ROOT ? 'orca-dev' : process.platform === 'linux' ? 'orca-ide' : 'orca');
const moduleId = process.argv.includes('--staff') ? '04' : '03';
const source = await readFile(new URL(moduleId === '04' ? '../tests/browser/staff.acceptance.js' : '../tests/browser/gallery.acceptance.js', import.meta.url), 'utf8');
const expression = `(async () => { ${source.replace('export async function', 'async function')} return await runGalleryAcceptance(); })()`;
const { stdout } = await promisify(execFile)(executable, ['eval', '--page', page, '--expression', expression, '--json'], { timeout: 45000, maxBuffer: 2 * 1024 * 1024 });
const response = JSON.parse(stdout);
if (!response.ok) throw new Error(response.error?.message || 'Browser evaluation failed');
const result = typeof response.result.result === 'string' ? JSON.parse(response.result.result) : response.result.result;
if (!Array.isArray(result?.checks)) throw new Error('Unexpected browser test response');
for (const check of result.checks) console.log(`${check.passed ? 'PASS' : 'FAIL'} ${check.name}${check.error ? `: ${check.error}` : ''}`);
await mkdir(new URL('../tests/results/', import.meta.url), { recursive: true });
await writeFile(new URL(`../tests/results/module${moduleId}-browser.json`, import.meta.url), JSON.stringify(result, null, 2) + '\n');
await writeFile(new URL(`../tests/results/module${moduleId}-browser-${result.viewport.width}.json`, import.meta.url), JSON.stringify(result, null, 2) + '\n');
const passed = result.checks.filter(check => check.passed).length;
console.log(`${passed}/${result.checks.length} browser acceptance checks passed.`);
if (passed !== result.checks.length) process.exitCode = 1;
