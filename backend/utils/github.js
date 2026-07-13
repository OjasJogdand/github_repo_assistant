import path from 'node:path';
import simpleGit from 'simple-git';

// Parse a public GitHub repository URL to get the owner and name
export function parseGitHubUrl(githubUrl) {
  const url = new URL(githubUrl.trim());
  if (url.hostname !== 'github.com') {
    throw new Error('Only GitHub URLs are supported.');
  }

  const [ownerName, repoName] = url.pathname.split('/').filter(Boolean);
  if (!ownerName || !repoName) {
    throw new Error('Invalid GitHub repository URL.');
  }

  return {
    ownerName,
    repoName: repoName.replace(/\.git$/, ''),
    normalizedUrl: `https://github.com/${ownerName}/${repoName.replace(/\.git$/, '')}`,
  };
}

// Clone a GitHub repository to a local folder
export async function cloneRepository(githubUrl, targetFolder) {
  const parsed = parseGitHubUrl(githubUrl);
  const git = simpleGit();
  await git.clone(parsed.normalizedUrl, targetFolder, ['--depth', '1']);
  return path.resolve(targetFolder);
}