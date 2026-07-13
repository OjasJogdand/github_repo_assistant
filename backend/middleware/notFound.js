// Catch requests to URLs that do not match any route
export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

