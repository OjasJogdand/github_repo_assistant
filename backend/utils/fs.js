import fs from 'node:fs/promises';

// Create a folder if it does not exist
export async function ensureDirectory(folderPath) {
  await fs.mkdir(folderPath, { recursive: true });
}