import { cp, mkdir, readFile, rm, writeFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateConfig } from '../frontend/src/config.js';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export async function packageFrontend({ sourceDir = path.join(projectRoot, 'frontend'), outputDir = path.join(projectRoot, 'dist'), configPath } = {}) {
  const source = path.resolve(sourceDir);
  const output = path.resolve(outputDir);
  const overlaps = (a, b) => a === b || b.startsWith(`${a}${path.sep}`);
  if (overlaps(source, output) || overlaps(output, source)) throw new Error('Package output must be separate from the frontend source.');
  const raw = await readFile(configPath ?? path.join(source, 'public/config.example.json'), 'utf8');
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error('Package configuration must be valid JSON.'); }
  const validated = validateConfig(value);
  const config = { ...validated, azure: { endpoints: Object.fromEntries(['upload', 'list', 'detail', 'update', 'delete'].map(key => [key, validated.azure.endpoints[key]])) } };
  // Default artifacts deliberately use the safe sample, never a developer's runtime config.
  if (!configPath && (config.mode !== 'mock' || Object.values(config.azure.endpoints).some(Boolean))) {
    throw new Error('Default package configuration must use mock mode with empty endpoints.');
  }
  await rm(output, { recursive: true, force: true });
  await cp(source, output, {
    recursive: true,
    filter: async entry => {
      const relative = path.relative(source, entry);
      if (relative === path.join('public', 'config.json')) return false;
      if (relative.split(path.sep).some(part => part.startsWith('.') || part === 'node_modules')) return false;
      return !(await lstat(entry)).isSymbolicLink();
    },
  });
  await mkdir(path.join(output, 'public'), { recursive: true });
  await writeFile(path.join(output, 'public', 'config.json'), `${JSON.stringify(config, null, 2)}\n`);
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.length && (args.length !== 2 || args[0] !== '--config')) throw new Error('Usage: npm run package -- [--config <local-config-path>]');
    await packageFrontend({ configPath: args[1] });
    console.log('Frontend packaged in dist. All packaged configuration is browser-readable.');
  } catch (error) {
    console.error(error.code ? 'Frontend packaging failed. Check local input files and permissions.' : error.message);
    process.exitCode = 1;
  }
}
