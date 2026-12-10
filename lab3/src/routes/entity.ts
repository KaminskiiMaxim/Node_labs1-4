import { Router, Request, Response } from 'express';
import { createBookSchema, updateBookSchema } from '../schemas/entity.schema';
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from '../storage/entity';
import { validate } from '../middleware/validate';

const router = Router();

// Додатковий маршрут під домен: книги до 1950 року
router.get('/classics', (_req: Request, res: Response) => {
  const classics = getAllBooks().filter((b) => b.year < 1950);
  res.status(200).json(classics);
});

router.get('/', (req: Request, res: Response) => {
  const genre = typeof req.query.genre === 'string' ? req.query.genre : undefined;
  const year = req.query.year ? Number(req.query.year) : undefined;

  const list = getAllBooks({ genre, year });
  res.status(200).json(list);
});

router.get('/:id', (req: Request<{ id: string }>, res: Response) => {
  const book = getBookById(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  res.status(200).json(book);
});

router.post('/', validate(createBookSchema), (req: Request, res: Response) => {
  const created = createBook(req.body);
  res.status(201).json(created);
});

router.patch('/:id', validate(updateBookSchema), (req: Request<{ id: string }>, res: Response) => {
  const updated = updateBook(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Book not found' });
  }
  res.status(200).json(updated);
});

router.delete('/:id', (req: Request<{ id: string }>, res: Response) => {
  const deleted = deleteBook(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Book not found' });
  }
  res.status(204).send();
});

export default router;