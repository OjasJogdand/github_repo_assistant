import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { jwtSecret } from '../config/env.js';

// Hash a password with scryptSync for a simple beginner-friendly demo
export function hashPassword(password) {
  const salt = 'fixed-demo-salt';
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

// Log in an existing user
export async function loginUser(email, password) {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }

  const passwordHash = hashPassword(password);
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new Error('User not found. Please sign up.');
  } else if (user.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password.');
  }

  const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '7d' });

  return { id: user.id, email: user.email, createdAt: user.createdAt, token };
}

// Sign up a new user
export async function signupUser(email, password) {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('Email already registered.');
  }

  const passwordHash = hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash },
    select: { id: true, email: true, createdAt: true, passwordHash: true },
  });

  const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '7d' });

  return { id: user.id, email: user.email, createdAt: user.createdAt, token };
}