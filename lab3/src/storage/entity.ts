import crypto from 'crypto';
import { Book, BookFilter, CreateBookInput, UpdateBookInput } from '../schemas/entity.schema';

const books = new Map<string, Book>();

export function getAllBooks(filter?: BookFilter): Book[] {
  let list = Array.from(books.values());

  if (filter?.genre) {
    list = list.filter((b) => b.genre === filter.genre);
  }
  if (filter?.year) {
    list = list.filter((b) => b.year === filter.year);
  }

  return list;
}

export function getBookById(id: string): Book | undefined {
  return books.get(id);
}

export function createBook(data: CreateBookInput): Book {
  const now = new Date();
  const book: Book = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  books.set(book.id, book);
  return book;
}

export function updateBook(id: string, data: UpdateBookInput): Book | undefined {
  const existing = books.get(id);
  if (!existing) return undefined;

  const updated: Book = {
    ...existing,
    ...data,
    updatedAt: new Date(),
  };
  books.set(id, updated);
  return updated;
}

export function deleteBook(id: string): boolean {
  return books.delete(id);
}

export function resetBooks(): void {
  books.clear();
}