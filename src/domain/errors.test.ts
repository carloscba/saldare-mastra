import { describe, it, expect } from 'vitest';
import {
  InvalidBankError,
  UnsupportedFileTypeError,
  FileTooLargeError,
  StatementNotFoundError,
  StatementNotReadyError,
} from './errors.js';

describe('domain errors', () => {
  it('InvalidBankError incluye el banco recibido', () => {
    const err = new InvalidBankError('FakeBank');
    expect(err.message).toContain('FakeBank');
  });

  it('UnsupportedFileTypeError incluye el tipo recibido', () => {
    const err = new UnsupportedFileTypeError('text/plain');
    expect(err.message).toContain('text/plain');
  });

  it('FileTooLargeError expone el límite', () => {
    const err = new FileTooLargeError(5_000_000);
    expect(err.maxBytes).toBe(5_000_000);
    expect(err.message).toContain('5000000');
  });

  it('StatementNotFoundError incluye el runId', () => {
    const err = new StatementNotFoundError('run-123');
    expect(err.message).toContain('run-123');
  });

  it('StatementNotReadyError incluye el estado', () => {
    const err = new StatementNotReadyError('failed');
    expect(err.status).toBe('failed');
    expect(err.message).toContain('failed');
  });
});
