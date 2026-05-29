import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { success } from "../utils/api-response.js";

const contactBodySchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(1).max(2000)
});

export async function registerContactRoutes(app: FastifyInstance) {
  app.post("/api/contact", async (request) => {
    const body = contactBodySchema.parse(request.body);

    request.log.info({ email: body.email }, "contact message accepted");

    return success({
      accepted: true,
      message: "Message received"
    });
  });
}
