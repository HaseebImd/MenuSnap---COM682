import { copyFile, mkdir } from 'node:fs/promises';
import { constants } from 'node:fs';

const directory = new URL('../frontend/public/', import.meta.url);
await mkdir(directory, { recursive: true });

try {
  await copyFile(
    new URL('config.example.json', directory),
    new URL('config.json', directory),
    constants.COPYFILE_EXCL,
  );
  console.log('Created local frontend configuration in mock mode.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('Preserved existing frontend configuration.');
}
