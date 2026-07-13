// Return a simple health response so we know the server is running
export function getHealth(req, res) {
  res.json({ status: 'ok' });
}
