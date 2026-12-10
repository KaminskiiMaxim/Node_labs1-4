import express from 'express';
import cors from 'cors';
import booksRouter from './routes/entity';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/books', booksRouter);

app.use(errorHandler);

export default app;