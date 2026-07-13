import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';

// Verify the JSON Web Token in the Authorization header
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded; // Contains { id, email }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token.' });
  }
}
