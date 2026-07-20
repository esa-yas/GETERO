import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const requestId = request.id;

  if (error instanceof AppError) {
    const body: ErrorBody = {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId,
      },
    };
    return reply.status(error.statusCode).send(body);
  }

  if (error instanceof ZodError) {
    const body: ErrorBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: error.flatten(),
        requestId,
      },
    };
    return reply.status(400).send(body);
  }

  const fastifyError = error as FastifyError;
  if (fastifyError.validation) {
    const body: ErrorBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: fastifyError.message,
        details: fastifyError.validation,
        requestId,
      },
    };
    return reply.status(400).send(body);
  }

  if (fastifyError.statusCode === 429) {
    return reply.status(429).send({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests',
        requestId,
      },
    } satisfies ErrorBody);
  }

  if (fastifyError.statusCode && fastifyError.statusCode >= 400 && fastifyError.statusCode < 500) {
    return reply.status(fastifyError.statusCode).send({
      error: {
        code: fastifyError.code ?? 'CLIENT_ERROR',
        message: fastifyError.message,
        requestId,
      },
    } satisfies ErrorBody);
  }

  request.log.error({ err: error }, 'Unhandled error');

  return reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message:
        process.env.NODE_ENV === 'production'
          ? 'Internal server error'
          : error.message || 'Internal server error',
      requestId,
    },
  } satisfies ErrorBody);
}
