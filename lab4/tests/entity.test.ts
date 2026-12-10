import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { BookModel } from '../src/models/book.model';
import { setupTestDB, teardownTestDB } from './setup';

beforeAll(async () => setupTestDB());
afterAll(async () => teardownTestDB());
afterEach(async () => BookModel.deleteMany({}));

const book = { title: 'Dune', description: 'Sci-fi novel', year: 1965, genre: 'sci-fi' as const };

describe('Book model', () => {
  it('sets dates automatically', async () => {
    const doc = await BookModel.create(book);
    expect(doc.createdAt).toBeInstanceOf(Date);
    expect(doc.updatedAt).toBeInstanceOf(Date);
  });

  it('checks the virtual isClassic property', async () => {
    const doc = await BookModel.create({ ...book, year: 1949 });
    expect(doc.toJSON().isClassic).toBe(true);
  });

  it('does not save the virtual property in MongoDB', async () => {
    const doc = await BookModel.create({ ...book, year: 1949 });
    const raw = await BookModel.collection.findOne({ _id: doc._id });
    expect(raw).not.toHaveProperty('isClassic');
  });

  it('rejects an empty title', async () => {
    await expect(BookModel.create({ ...book, title: '   ' })).rejects.toThrow();
  });

  it('rejects an incorrect genre', async () => {
    await expect(BookModel.create({ ...book, genre: 'other' })).rejects.toThrow();
  });

  it('rejects a year outside the allowed range', async () => {
    await expect(BookModel.create({ ...book, year: 1200 })).rejects.toThrow();
  });
});

describe('Books API', () => {
  it('POST creates a book', async () => {
    const res = await request(app).post('/api/books').send(book).expect(201);
    expect(res.body.title).toBe('Dune');
    expect(res.body.id).toBeDefined();
  });

  it('POST returns 400 for invalid data', async () => {
    await request(app).post('/api/books').send({ ...book, title: '' }).expect(400);
  });

  it('GET returns books with pagination', async () => {
    await BookModel.create(book);
    const res = await request(app).get('/api/books').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  it('GET filters by genre', async () => {
    await BookModel.create([book, { ...book, title: 'Hamlet', genre: 'drama' }]);
    const res = await request(app).get('/api/books?genre=sci-fi').expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('GET filters by year', async () => {
    await BookModel.create([book, { ...book, title: 'Old', year: 1949 }]);
    const res = await request(app).get('/api/books?year=1949').expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('GET combines filters', async () => {
    await BookModel.create([book, { ...book, title: 'Old', year: 1949, genre: 'drama' }]);
    const res = await request(app).get('/api/books?genre=sci-fi&year=1965').expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('GET sorts by year ascending', async () => {
    await BookModel.create([{ ...book, title: 'New', year: 2000 }, { ...book, title: 'Old', year: 1900 }]);
    const res = await request(app).get('/api/books?sort=year&order=asc').expect(200);
    expect(res.body.data[0].year).toBe(1900);
  });

  it('GET supports pagination', async () => {
    await BookModel.create([{ ...book, title: 'One' }, { ...book, title: 'Two' }, { ...book, title: 'Three' }]);
    const res = await request(app).get('/api/books?page=2&limit=1').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.pages).toBe(3);
  });

  it('GET returns one book by id', async () => {
    const doc = await BookModel.create(book);
    const res = await request(app).get(`/api/books/${doc.id}`).expect(200);
    expect(res.body.title).toBe('Dune');
  });

  it('GET returns 404 for a missing valid id', async () => {
    await request(app).get(`/api/books/${new mongoose.Types.ObjectId()}`).expect(404);
  });

  it('GET returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/books/not-a-valid-id').expect(400);
    expect(res.body).toMatchObject({ path: '_id', value: 'not-a-valid-id' });
  });

  it('PATCH updates a book', async () => {
    const doc = await BookModel.create(book);
    const res = await request(app).patch(`/api/books/${doc.id}`).send({ title: 'Updated' }).expect(200);
    expect(res.body.title).toBe('Updated');
  });

  it('PATCH rejects unknown fields', async () => {
    const doc = await BookModel.create(book);
    const res = await request(app).patch(`/api/books/${doc.id}`).send({ titel: 'Wrong' }).expect(400);
    expect(res.body.code).toBe('unrecognized_keys');
  });

  it('PATCH returns 404 for missing book', async () => {
    await request(app).patch(`/api/books/${new mongoose.Types.ObjectId()}`).send({ title: 'Test' }).expect(404);
  });

  it('DELETE removes a book', async () => {
    const doc = await BookModel.create(book);
    await request(app).delete(`/api/books/${doc.id}`).expect(204);
  });

  it('DELETE returns 404 for missing book', async () => {
    await request(app).delete(`/api/books/${new mongoose.Types.ObjectId()}`).expect(404);
  });

  it('GET /classics returns books before 1950', async () => {
    await BookModel.create([{ ...book, title: 'Old', year: 1940 }, { ...book, title: 'New', year: 2000 }]);
    const res = await request(app).get('/api/books/classics').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Old');
  });

  it('does not return x-powered-by header', async () => {
    const res = await request(app).get('/api/books');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 413 for a body larger than 64 KB', async () => {
    await request(app).post('/api/books').send({ ...book, description: 'x'.repeat(70000) }).expect(413);
  });
});
