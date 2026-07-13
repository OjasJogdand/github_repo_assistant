import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { corsOrigin } from './config/env.js';

const app = express();

// Set up security and parse incoming JSON data
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

// Connect all the different parts of our API
app.use('/api', routes);

// Catch any requests to URLs that do not exist
app.use(notFound);

// Catch any errors that happen inside our code
app.use(errorHandler);

export default app;
