import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseGitHubUrl } from '../utils/github.js';
import { chunkRepositoryFile } from '../utils/treeSitter.js';
import { readRepositoryFiles } from '../utils/files.js';

// Run a tiny smoke test for the backend helpers
async function runSmokeTest() {
  const repo = parseGitHubUrl('https://github.com/vercel/next.js');
  assert.equal(repo.ownerName, 'vercel');
  assert.equal(repo.repoName, 'next.js');

  const tempRoot = path.join(process.cwd(), 'tests', 'tmp-repo');
  await fs.mkdir(tempRoot, { recursive: true });
  await fs.writeFile(path.join(tempRoot, 'sample.js'), 'function hello() {\n  return "hi";\n}\n');

  const files = await readRepositoryFiles(tempRoot);
  assert.equal(files.length, 1);

  const chunks = chunkRepositoryFile(files[0]);
  assert.ok(chunks.length > 0);

  console.log('Smoke test passed');
}

runSmokeTest().catch((error) => {
  console.error(error);
  process.exit(1);
});