import type { FastifyRequest } from "fastify";
import { ValidationError } from "./errors.js";

export type UploadedFile = {
  filename: string;
  mimetype: string;
  buffer: Buffer;
};

export type MultipartUpload = {
  fields: Record<string, string>;
  file?: UploadedFile;
};

function getBoundary(contentType: string | undefined) {
  const match = contentType?.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  return match?.[1] ?? match?.[2];
}

function parseDisposition(value: string | undefined) {
  const name = value?.match(/name="([^"]+)"/)?.[1];
  const filename = value?.match(/filename="([^"]*)"/)?.[1];
  return { name, filename };
}

function parseHeaders(headerText: string) {
  const headers: Record<string, string> = {};

  for (const line of headerText.split("\r\n")) {
    const separator = line.indexOf(":");
    if (separator <= 0) continue;
    headers[line.slice(0, separator).toLowerCase()] = line.slice(separator + 1).trim();
  }

  return headers;
}

export async function readMultipartUpload(request: FastifyRequest): Promise<MultipartUpload> {
  const boundary = getBoundary(request.headers["content-type"]);
  const body = request.body;

  if (!boundary || !Buffer.isBuffer(body)) {
    throw new ValidationError("Expected multipart form data");
  }

  const fields: Record<string, string> = {};
  let file: UploadedFile | undefined;
  const delimiter = Buffer.from(`--${boundary}`);
  let cursor = body.indexOf(delimiter);

  while (cursor !== -1) {
    const partStart = cursor + delimiter.length;
    if (body.slice(partStart, partStart + 2).toString("utf8") === "--") break;

    const next = body.indexOf(delimiter, partStart);
    if (next === -1) break;

    let part = body.slice(partStart, next);
    if (part.slice(0, 2).toString("utf8") === "\r\n") part = part.slice(2);
    if (part.slice(-2).toString("utf8") === "\r\n") part = part.slice(0, -2);

    const headerEnd = part.indexOf(Buffer.from("\r\n\r\n"));
    if (headerEnd !== -1) {
      const headers = parseHeaders(part.slice(0, headerEnd).toString("utf8"));
      const content = part.slice(headerEnd + 4);
      const disposition = parseDisposition(headers["content-disposition"]);

      if (disposition.name === "file" && disposition.filename !== undefined) {
        if (file) throw new ValidationError("Only one file can be uploaded");
        file = {
          filename: disposition.filename || "upload",
          mimetype: headers["content-type"] ?? "application/octet-stream",
          buffer: content
        };
      } else if (disposition.name) {
        fields[disposition.name] = content.toString("utf8");
      }
    }

    cursor = next;
  }

  return { fields, file };
}
