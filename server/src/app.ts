import Fastify from "fastify";
import compress from "@fastify/compress";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { env, allowedOrigins } from "./config/env.js";
import { registerErrorHandler } from "./plugins/app-error-handler.js";
import { registerContactRoutes } from "./routes/contact.routes.js";
import { registerConversionRoutes } from "./routes/conversion.routes.js";
import { registerHealthRoutes } from "./routes/health.routes.js";
import { registerImageRoutes } from "./routes/image.routes.js";
import { registerRecognitionRoutes } from "./routes/recognition.routes.js";
import { registerToolRoutes } from "./routes/tools.routes.js";

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL
    }
  });

  app.addContentTypeParser(/^multipart\/form-data(?:;.*)?$/, { parseAs: "buffer", bodyLimit: 25 * 1024 * 1024 }, (_request, body, done) => {
    done(null, body);
  });

  await app.register(helmet);
  await app.register(compress);
  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed"), false);
    },
    credentials: true
  });
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW
  });

  registerErrorHandler(app);

  await registerHealthRoutes(app);
  await registerToolRoutes(app);
  await registerContactRoutes(app);
  await registerConversionRoutes(app);
  await registerImageRoutes(app);
  await registerRecognitionRoutes(app);

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      ok: false,
      error: {
        code: "NOT_FOUND",
        message: `Route ${request.method} ${request.url} not found`
      }
    });
  });

  return app;
}
