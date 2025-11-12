#!/usr/bin/env node

import { createWriteStream } from 'fs';
import { readdir, mkdir, stat } from 'fs/promises';
import { pipeline } from 'stream/promises';
import { resolve, join, relative } from 'path';
import { createGzip } from 'zlib';
import archiver from 'archiver';

const ROOT = resolve(import.meta.dirname || __dirname, '..');
const BACKUPS_DIR = join(ROOT, 'backups');
const EXCLUDE = ['node_modules', 'backups', '.git'];

async function ensureBackupsDir() {
  try {
    await mkdir(BACKUPS_DIR, { recursive: true });
  } catch (err) {
    if (err.code !== 'EEXIST') throw err;
  }
}

async function getAllFiles(dir, fileList = []) {
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    const relativePath = relative(ROOT, fullPath);

    if (EXCLUDE.some(ex => relativePath.startsWith(ex))) continue;

    if (entry.isDirectory()) {
      await getAllFiles(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }

  return fileList;
}

async function createSnapshot() {
  await ensureBackupsDir();

  const now = new Date();
  const timestamp = now.toISOString()
    .replace(/[-:]/g, '')
    .replace('T', '-')
    .slice(0, 13);

  const zipPath = join(BACKUPS_DIR, `${timestamp}.zip`);
  const output = createWriteStream(zipPath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(output);

  const files = await getAllFiles(ROOT);

  for (const file of files) {
    const relativePath = relative(ROOT, file);
    archive.file(file, { name: relativePath });
  }

  await archive.finalize();

  await new Promise((resolve, reject) => {
    output.on('close', resolve);
    output.on('error', reject);
  });

  console.log(`✓ Snapshot créé: ${zipPath}`);
  console.log(`  Taille: ${(archive.pointer() / 1024).toFixed(2)} KB`);
  console.log(`  Fichiers: ${files.length}`);
}

createSnapshot().catch(err => {
  console.error('Erreur:', err.message);
  process.exit(1);
});
