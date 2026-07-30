import { loginUser, signupUser } from '../services/authService.js';

// Log in a user with their email and password
export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body.email, req.body.password);
    res.json(user);
  } catch (error) {
    if (error.message === 'User not found. Please sign up.' || error.message === 'Invalid email or password.') {
      res.status(401);
    }
    next(error);
  }
}

// Sign up a new user
export async function signup(req, res, next) {
  try {
    const user = await signupUser(req.body.email, req.body.password);
    res.status(201).json(user);
  } catch (error) {
    if (error.message === 'Email already registered.') {
      res.status(409);
    }
    next(error);
  }
}