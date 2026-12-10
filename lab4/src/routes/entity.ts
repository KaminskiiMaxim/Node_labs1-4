import { Router, Request, Response, NextFunction } from 'express';
import { createBookSchema, updateBookSchema } from '../schemas/entity.schema';
import { getAllBooks, getBookById, createBook, updateBook, deleteBook, getClassics } from '../storage/entity';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/classics', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(200).json(await getClassics());
  } catch (err) { next(err); }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const genre = typeof req.query['genre'] === 'string' ? req.query['genre'] : undefined;
    const year = typeof req.query['year'] === 'string' ? Number(req.query['year']) : undefined;
    const page = Math.max(1, Number(req.query['page']) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query['limit']) || 10));
    const sort = typeof req.query['sort'] === 'string' ? req.query['sort'] : 'createdAt';
    const order = req.query['order'] === 'asc' ? 'asc' : 'desc';

    const result = await getAllBooks({ genre, year }, sort, order, page, limit);
    res.status(200).json(result);
  } catch (err) { next(err); }
});

router.get('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const book = await getBookById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) { next(err); }
});

router.post('/', validate(createBookSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await createBook(req.body));
  } catch (err) { next(err); }
});

router.patch('/:id', validate(updateBookSchema), async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const book = await updateBook(req.params.id, req.body);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const book = await deleteBook(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(204).send();
  } catch (err) { next(err); }
});

export default router;
