import { ZodError, type ZodType } from 'zod';

export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class BadRequest extends AppError {
  constructor(message = 'Bad request', details?: unknown) {
    super('validation_error', 400, message, details);
  }
}
export class Unauthorized extends AppError {
  constructor(message = 'Unauthorized') {
    super('unauthorized', 401, message);
  }
}
export class Forbidden extends AppError {
  constructor(message = 'Forbidden') {
    super('forbidden', 403, message);
  }
}
export class NotFound extends AppError {
  constructor(resource = 'Resource') {
    super('not_found', 404, `${resource} not found`);
  }
}
export class Conflict extends AppError {
  constructor(message = 'Conflict') {
    super('conflict', 409, message);
  }
}

export function validate<T>(schema: ZodType<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (e) {
    if (e instanceof ZodError) {
      throw new BadRequest(
        'validation_error',
        e.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
      );
    }
    throw e;
  }
}
