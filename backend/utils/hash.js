import crypto from 'node:crypto';

// Hash text into a stable hex string
export function hashText(text) {
  return crypto.createHash('sha1').update(String(text)).digest('hex');
}