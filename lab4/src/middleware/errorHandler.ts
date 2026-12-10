import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of err.issues) {
      fields[issue.path.join('.') || '_root'] = issue.message;
    }
    return res.status(400).json({ error: 'VALIDATION_ERROR', code: err.issues[0]?.code, fields });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'INVALID_ID', path: err.path, value: err.value });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: err.message });
  }

  if ((err as any).status === 413 || (err as any).type === 'entity.too.large') {
    return res.status(413).json({ error: 'PAYLOAD_TOO_LARGE' });
  }

  if ((err as any).code === 11000) {
    return res.status(409).json({ error: 'DUPLICATE_KEY' });
  }

  return res.status(500).json({ error: 'Internal server error', message: err.message });
}
