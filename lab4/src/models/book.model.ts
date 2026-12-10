import mongoose, { Schema } from 'mongoose';

export interface Book {
  title: string;
  description?: string;
  year: number;
  genre: 'fantasy' | 'sci-fi' | 'detective' | 'drama';
  createdAt?: Date;
  updatedAt?: Date;
  isClassic?: boolean;
}

const bookSchema = new Schema<Book>({
  title: {
    type: String,
    required: true,
    minlength: [1, 'Мінімум {MINLENGTH} символ'],
    maxlength: [100, 'Максимум {MAXLENGTH} символів'],
    validate: {
      validator: (value: string) => value.trim().length > 0,
      message: 'Назва книги не може складатися лише з пробілів'
    }
  },
  description: {
    type: String,
    maxlength: [500, 'Максимум {MAXLENGTH} символів']
  },
  year: {
    type: Number,
    required: true,
    min: [1450, 'Рік не може бути раніше {MIN}'],
    max: [2026, 'Рік не може бути пізніше {MAX}'],
    validate: {
      validator: Number.isInteger,
      message: 'Рік має бути цілим числом'
    }
  },
  genre: {
    type: String,
    required: true,
    enum: ['fantasy', 'sci-fi', 'detective', 'drama']
  }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

bookSchema.virtual('isClassic').get(function () {
  return this.year < 1950;
});

export const BookModel = mongoose.model<Book>('Book', bookSchema);
