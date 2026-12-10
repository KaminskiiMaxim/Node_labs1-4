import request from 'supertest';
import app from '../src/app';
import { resetBooks } from '../src/storage/entity';

beforeEach(() => {
  resetBooks();
});

describe('Books API', () => {
  it('POST /api/books створює книгу та повертає 201', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({ title: 'Dune', description: 'Sci-fi novel', year: 1965, genre: 'sci-fi' })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Dune');
  });

  it('POST /api/books повертає 400 при невалідних даних', async () => {
    await request(app)
      .post('/api/books')
      .send({ title: '', year: 100, genre: 'unknown' })
      .expect(400);
  });

  it('GET /api/books повертає список книг', async () => {
    await request(app)
      .post('/api/books')
      .send({ title: 'Book 1', year: 2000, genre: 'drama' });

    const res = await request(app).get('/api/books').expect(200);
    expect(res.body).toHaveLength(1);
  });

  it('GET /api/books/:id повертає книгу за id', async () => {
    const created = await request(app)
      .post('/api/books')
      .send({ title: 'Sherlock', year: 1892, genre: 'detective' });

    const res = await request(app).get(`/api/books/${created.body.id}`).expect(200);
    expect(res.body.title).toBe('Sherlock');
  });

  it('GET /api/books/:id повертає 404, якщо книги немає', async () => {
    await request(app).get('/api/books/non-existent-id').expect(404);
  });

  it('PATCH /api/books/:id оновлює книгу', async () => {
    const created = await request(app)
      .post('/api/books')
      .send({ title: 'Old Title', year: 2010, genre: 'fantasy' });

    const res = await request(app)
      .patch(`/api/books/${created.body.id}`)
      .send({ title: 'New Title' })
      .expect(200);

    expect(res.body.title).toBe('New Title');
  });

  it('PATCH /api/books/:id повертає 404 для неіснуючого id', async () => {
    await request(app)
      .patch('/api/books/bad-id')
      .send({ title: 'Test' })
      .expect(404);
  });

  it('DELETE /api/books/:id видаляє книгу та повертає 204', async () => {
    const created = await request(app)
      .post('/api/books')
      .send({ title: 'Delete me', year: 2020, genre: 'drama' });

    await request(app).delete(`/api/books/${created.body.id}`).expect(204);
    await request(app).get(`/api/books/${created.body.id}`).expect(404);
  });

  it('DELETE /api/books/:id повертає 404, якщо не знайдено', async () => {
    await request(app).delete('/api/books/missing-id').expect(404);
  });

  it('GET /api/books фільтрує за genre', async () => {
    await request(app).post('/api/books').send({ title: 'B1', year: 2001, genre: 'fantasy' });
    await request(app).post('/api/books').send({ title: 'B2', year: 2001, genre: 'sci-fi' });

    const res = await request(app).get('/api/books?genre=fantasy').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].genre).toBe('fantasy');
  });

  it('GET /api/books фільтрує за year', async () => {
    await request(app).post('/api/books').send({ title: 'B1', year: 1999, genre: 'drama' });
    await request(app).post('/api/books').send({ title: 'B2', year: 2022, genre: 'drama' });

    const res = await request(app).get('/api/books?year=1999').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].year).toBe(1999);
  });

  it('GET /api/books фільтрує за комбінацією genre та year', async () => {
    await request(app).post('/api/books').send({ title: 'B1', year: 2005, genre: 'sci-fi' });
    await request(app).post('/api/books').send({ title: 'B2', year: 2010, genre: 'sci-fi' });

    const res = await request(app).get('/api/books?genre=sci-fi&year=2005').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('B1');
  });

  it('GET /api/books/classics повертає книги до 1950 року', async () => {
    await request(app).post('/api/books').send({ title: 'Old', year: 1900, genre: 'detective' });
    await request(app).post('/api/books').send({ title: 'New', year: 2024, genre: 'detective' });

    const res = await request(app).get('/api/books/classics').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Old');
  });
});