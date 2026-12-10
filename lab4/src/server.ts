import 'dotenv/config';
import app from './app';
import { connectDB } from './config/database';
import mongoose from 'mongoose';

const PORT = Number(process.env['PORT']) || 3000;

async function start() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    process.on('SIGTERM', () => {
      setTimeout(() => process.exit(1), 8000).unref();
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    });
  } catch (err) {
    console.error('Не вдалося підключитися до MongoDB:', err);
    process.exit(1);
  }
}

start();
