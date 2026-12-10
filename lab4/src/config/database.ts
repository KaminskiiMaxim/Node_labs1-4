import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
  const uri = process.env['MONGODB_URI'];

  if (!uri) {
    throw new Error('MONGODB_URI не вказано');
  }

  await mongoose.connect(uri);

  mongoose.connection.on('error', (err) => {
    console.error('Помилка MongoDB:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB відключено');
  });
}
