import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { convertDocument } from "../services/document-conversion.js";
import { ValidationError } from "../utils/errors.js";
import { readMultipartUpload } from "../utils/multipart.js";

const targetFormatSchema = z.enum(["pdf", "docx"]);

export async function registerConversionRoutes(app: FastifyInstance) {
  app.post("/api/convert/document", async (request, reply) => {
    const upload = await readMultipartUpload(request);

    if (!upload.file) {
      throw new ValidationError("Document file is required");
    }

    const targetFormat = targetFormatSchema.parse(upload.fields.targetFormat);
    const result = await convertDocument({
      filename: upload.file.filename,
      buffer: upload.file.buffer,
      targetFormat
    });

    return reply
      .header("content-type", result.mimeType)
      .header("content-disposition", `attachment; filename="${encodeURIComponent(result.filename)}"`)
      .send(result.buffer);
  });
}
