import type { FastifyInstance } from "fastify";
import { recognizeDigit } from "../services/digit-recognition.js";
import { success } from "../utils/api-response.js";
import { ValidationError } from "../utils/errors.js";
import { readMultipartUpload } from "../utils/multipart.js";

export async function registerRecognitionRoutes(app: FastifyInstance) {
  app.post("/api/recognize/digit", async (request) => {
    const upload = await readMultipartUpload(request);

    if (!upload.file) {
      throw new ValidationError("Image file is required");
    }

    const result = await recognizeDigit({
      filename: upload.file.filename,
      mimetype: upload.file.mimetype,
      buffer: upload.file.buffer
    });

    return success(result);
  });
}
