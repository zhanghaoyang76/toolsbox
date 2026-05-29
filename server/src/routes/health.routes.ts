import type { FastifyInstance } from "fastify";
import { success } from "../utils/api-response.js";

export async function registerHealthRoutes(app: FastifyInstance) {
  app.get("/health", async () => {
    return success({
      service: "toolsbox-api",
      status: "ok",
      timestamp: new Date().toISOString()
    });
  });
}
