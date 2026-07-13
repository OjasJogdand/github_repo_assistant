import fs from 'node:fs/promises';
import path from 'node:path';

const ignoredFolders = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.venv']);
const codeExtensions = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.py', '.json', '.md',
  '.c', '.cpp', '.h', '.hpp', '.java', '.go', '.rb', '.php', '.cs', '.swift', '.kt', '.rs'
]);

// Check if a file or folder path should be ignored
export function shouldIgnorePath(filePath) {
  return filePath.split(path.sep).some((part) => ignoredFolders.has(part));
}

// Check if a file looks like code or documentation based on its extension
export function isCodeFile(filePath) {
  return codeExtensions.has(path.extname(filePath).toLowerCase());
}

// Read all allowed repository files from a local folder
export async function readRepositoryFiles(rootFolder) {
  const files = [];
  console.log('DEBUG: Supported extensions =', Array.from(codeExtensions).join(', '));

  async function walk(currentFolder) {
    const entries = await fs.readdir(currentFolder, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentFolder, entry.name);

      if (shouldIgnorePath(fullPath)) {
        console.log(`DEBUG: Skipped (ignored folder) - ${fullPath}`);
        continue;
      }

      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }

      console.log(`DEBUG: Discovered file - ${fullPath}`);

      if (!isCodeFile(fullPath)) {
        console.log(`DEBUG: Skipped (unsupported extension) - ${fullPath}`);
        continue;
      }

      const content = await fs.readFile(fullPath, 'utf8');
      files.push({ path: fullPath, content });
    }
  }

  await walk(rootFolder);
  return files;
}