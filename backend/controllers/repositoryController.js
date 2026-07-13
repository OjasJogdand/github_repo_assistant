import {
  indexRepositoryForUser,
  getRepositoriesForUser,
  getRepositoryById,
  getRepositoryStatusById,
  deleteRepository as deleteRepositoryService,
} from '../services/repositoryService.js';

// Start downloading and indexing a GitHub repository
export async function indexRepository(req, res, next) {
  try {
    const repository = await indexRepositoryForUser(req.user.id, req.body.githubUrl);
    res.status(201).json(repository);
  } catch (error) {
    next(error);
  }
}

// List all repositories for a user
export async function listRepositories(req, res, next) {
  try {
    const repositories = await getRepositoriesForUser(req.user.id);
    res.json(repositories);
  } catch (error) {
    next(error);
  }
}

// Get details for one specific repository
export async function getRepository(req, res, next) {
  try {
    const repository = await getRepositoryById(req.params.repositoryId);
    res.json(repository);
  } catch (error) {
    next(error);
  }
}

// Check the current status of a repository (like whether it is still indexing)
export async function getRepositoryStatus(req, res, next) {
  try {
    const status = await getRepositoryStatusById(req.params.repositoryId);
    res.json(status);
  } catch (error) {
    next(error);
  }
}

// Delete a repository completely
export async function deleteRepository(req, res, next) {
  try {
    await deleteRepositoryService(req.params.repositoryId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}