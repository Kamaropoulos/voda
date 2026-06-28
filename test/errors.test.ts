import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { NotFound, BadRequest, validate } from '../src/lib/errors.js';

describe('errors', () => {
  it('NotFound carries code + status', () => {
    const e = new NotFound('asset');
    expect(e.statusCode).toBe(404);
    expect(e.code).toBe('not_found');
  });

  it('validate returns parsed data on success', () => {
    expect(validate(z.object({ a: z.number() }), { a: 1 })).toEqual({ a: 1 });
  });

  it('validate throws BadRequest with details on failure', () => {
    try {
      validate(z.object({ a: z.number() }), { a: 'x' });
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(BadRequest);
      expect((e as BadRequest).code).toBe('validation_error');
      expect(Array.isArray((e as BadRequest).details)).toBe(true);
    }
  });
});
