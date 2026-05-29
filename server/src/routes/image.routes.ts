import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { repairImageRegions, repairRegionsSchema } from "../services/image-repair.js";
import { ValidationError } from "../utils/errors.js";
import { readMultipartUpload } from "../utils/multipart.js";

const regionsPayloadSchema = z.string().transform((value, context) => {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    context.addIssue({
      code: "custom",
      message: "Regions must be valid JSON"
    });
    return z.NEVER;
  }
});

export async function registerImageRoutes(app: FastifyInstance) {
  app.post("/api/images/watermark-remove", async (request, reply) => {
    const upload = await readMultipartUpload(request);

    if (!upload.file) {
      throw new ValidationError("Image file is required");
    }

    const regions = repairRegionsSchema.parse(regionsPayloadSchema.parse(upload.fields.regions));
    const result = await repairImageRegions({
      filename: upload.file.filename,
      mimetype: upload.file.mimetype,
      buffer: upload.file.buffer,
      regions
    });

    return reply
      .header("content-type", result.mimeType)
      .header("content-disposition", `attachment; filename="${encodeURIComponent(result.filename)}"`)
      .send(result.buffer);
  });
}
