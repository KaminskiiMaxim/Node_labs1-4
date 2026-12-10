import { FilterQuery } from 'mongoose';
import { BookModel, Book } from '../models/book.model';
import { CreateBookInput, UpdateBookInput, BookFilter } from '../schemas/entity.schema';

export async function getAllBooks(filter: BookFilter = {}, sort = 'createdAt', order: 'asc' | 'desc' = 'desc', page = 1, limit = 10) {
  const query: FilterQuery<Book> = {};
  if (filter.genre) query.genre = filter.genre;
  if (filter.year) query.year = filter.year;

  const direction = order === 'asc' ? 1 : -1;
  const sortQuery: Record<string, 1 | -1> = { [sort]: direction, _id: direction };
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    BookModel.find(query).sort(sortQuery).skip(skip).limit(limit).maxTimeMS(2000),
    BookModel.countDocuments(query)
  ]);

  return {
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

export function getBookById(id: string) {
  return BookModel.findById(id);
}

export function createBook(data: CreateBookInput) {
  return BookModel.create(data);
}

export function updateBook(id: string, data: UpdateBookInput) {
  return BookModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

export function deleteBook(id: string) {
  return BookModel.findByIdAndDelete(id);
}

export function getClassics() {
  return BookModel.find({ year: { $lt: 1950 } }).sort({ year: 1, _id: 1 });
}
