import { z } from 'zod';

export const createBookSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  year: z.number().int().min(1450).max(2026),
  genre: z.enum(['fantasy', 'sci-fi', 'detective', 'drama'])
});

export const updateBookSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  year: z.number().int().min(1450).max(2026).optional(),
  genre: z.enum(['fantasy', 'sci-fi', 'detective', 'drama']).optional()
}).strict();

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;

export type Book = CreateBookInput & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

export interface BookFilter {
  genre?: string;
  year?: number;
}
