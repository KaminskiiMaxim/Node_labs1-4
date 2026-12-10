import express from 'express';
import cors from 'cors';
import booksRouter from './routes/entity';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.disable('x-powered-by');
app.use(cors({ exposedHeaders: ['X-Total-Count'] }));
app.use(express.json({ limit: '64kb' }));
app.use('/api/books', booksRouter);
app.use(errorHandler);

export default app;
