import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { failure } from "../utils/api-response.js";
import { AppError } from "../utils/errors.js";

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send(failure("VALIDATION_ERROR", "Validation failed", error.issues));
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send(failure(error.code, error.message, error.details));
    }

    request.log.error({ err: error }, "unhandled request error");

    return reply.status(500).send(failure("INTERNAL_ERROR", "Internal server error"));
  });
}
