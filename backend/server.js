import 'dotenv/config';
import app from './app.js';
import { port } from './config/env.js';

// Start the Express server and listen for incoming requests
function startServer() {
  console.log("DATABASE_URL =", process.env.DATABASE_URL);
console.log("Starts with:", process.env.DATABASE_URL?.startsWith("postgresql://"));
  app.listen(port, () => {
    console.log(`Server running on http://127.0.0.1:${port}`);
  });
}

startServer();
