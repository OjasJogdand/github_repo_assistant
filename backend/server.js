import 'dotenv/config';
import app from './app.js';
import { port } from './config/env.js';
import { initQdrant } from './utils/qdrant.js';

// Start the Express server and listen for incoming requests
async function startServer() {
  console.log("DATABASE_URL =", process.env.DATABASE_URL);
  console.log("Starts with:", process.env.DATABASE_URL?.startsWith("postgresql://"));
  
  try {
    await initQdrant();
    console.log("Qdrant initialized successfully with payload indexes.");
  } catch (err) {
    console.error("Failed to initialize Qdrant:", err);
  }

  app.listen(port, () => {
    console.log(`Server running on http://127.0.0.1:${port}`);
  });
}

startServer();
