import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { validateConfig } from '../frontend/src/config.js';

async function checkJavaScript(directory) {
  let count = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) count += await checkJavaScript(path);
    else if (/\.(m?js)$/.test(entry.name)) {
      execFileSync(process.execPath, ['--check', fileURLToPath(path)], { stdio: 'inherit' });
      count += 1;
    }
  }
  return count;
}

const root = new URL('../', import.meta.url);
const frontendCount = await checkJavaScript(new URL('frontend/src/', root));
const scriptCount = await checkJavaScript(new URL('scripts/', root));
const example = JSON.parse(await readFile(new URL('frontend/public/config.example.json', root), 'utf8'));
validateConfig(example);
console.log(`Syntax checked ${frontendCount + scriptCount} JavaScript files; example configuration is valid.`);
console.log('This is a scaffold check, not an Azure integration or end-to-end test.');
