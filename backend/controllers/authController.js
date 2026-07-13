import { loginUser } from '../services/authService.js';

// Log in a user with their email and password
export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body.email, req.body.password);
    res.json(user);
  } catch (error) {
    next(error);
  }
}