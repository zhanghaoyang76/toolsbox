import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { tools } from "../data/tools.js";
import { success } from "../utils/api-response.js";
import { NotFoundError } from "../utils/errors.js";

const slugParamsSchema = z.object({
  slug: z.string().min(1)
});

export async function registerToolRoutes(app: FastifyInstance) {
  app.get("/api/tools", async () => {
    return success({ tools });
  });

  app.get("/api/tools/:slug", async (request) => {
    const { slug } = slugParamsSchema.parse(request.params);
    const tool = tools.find((item) => item.slug === slug);

    if (!tool) {
      throw new NotFoundError("Tool not found");
    }

    return success({ tool });
  });
}
