import sharp from "sharp";
import { z } from "zod";
import { ValidationError } from "../utils/errors.js";

export type RepairRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ImageRepairInput = {
  filename: string;
  mimetype: string;
  buffer: Buffer;
  regions: RepairRegion[];
};

export type ImageRepairResult = {
  filename: string;
  mimeType: string;
  buffer: Buffer;
};

const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const repairRegionSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  width: z.number().int().min(1),
  height: z.number().int().min(1)
});

export const repairRegionsSchema = z.array(repairRegionSchema).min(1).max(20);

function outputName(filename: string) {
  const dotIndex = filename.lastIndexOf(".");
  if (dotIndex <= 0) return `${filename}-repaired`;
  return `${filename.slice(0, dotIndex)}-repaired${filename.slice(dotIndex)}`;
}

function validateBounds(regions: RepairRegion[], imageWidth: number, imageHeight: number) {
  for (const region of regions) {
    if (region.x + region.width > imageWidth || region.y + region.height > imageHeight) {
      throw new ValidationError("Repair region is outside image bounds", { region, imageWidth, imageHeight });
    }
  }
}

export async function repairImageRegions(input: ImageRepairInput): Promise<ImageRepairResult> {
  if (!supportedMimeTypes.has(input.mimetype)) {
    throw new ValidationError("Unsupported image type");
  }

  const regions = repairRegionsSchema.parse(input.regions);
  const metadata = await sharp(input.buffer).metadata();
  const imageWidth = metadata.width;
  const imageHeight = metadata.height;

  if (!imageWidth || !imageHeight) {
    throw new ValidationError("Image dimensions could not be read");
  }

  validateBounds(regions, imageWidth, imageHeight);

  const composites = await Promise.all(
    regions.map(async (region) => ({
      input: await sharp(input.buffer)
        .extract({ left: region.x, top: region.y, width: region.width, height: region.height })
        .blur(18)
        .toBuffer(),
      left: region.x,
      top: region.y
    }))
  );

  const buffer = await sharp(input.buffer).composite(composites).toBuffer();

  return {
    filename: outputName(input.filename),
    mimeType: input.mimetype,
    buffer
  };
}
