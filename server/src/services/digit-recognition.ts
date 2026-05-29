import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { env } from "../config/env.js";
import { PythonDependencyError, ValidationError } from "../utils/errors.js";

export type DigitRecognitionInput = {
  filename: string;
  mimetype: string;
  buffer: Buffer;
};

export type DigitRecognitionResult = {
  digit: number;
  confidence: number;
  probabilities: number[];
};

const supportedMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

const predictionSchema = z.object({
  digit: z.number().int().min(0).max(9),
  confidence: z.number().min(0).max(1),
  probabilities: z.array(z.number().min(0).max(1)).length(10)
});

function extensionFor(filename: string, mimetype: string) {
  const extension = path.extname(filename).toLowerCase();
  if ([".png", ".jpg", ".jpeg", ".webp"].includes(extension)) return extension;
  if (mimetype === "image/png") return ".png";
  if (mimetype === "image/webp") return ".webp";
  return ".jpg";
}

function mlDir() {
  const cwd = process.cwd();
  return path.basename(cwd).toLowerCase() === "server"
    ? path.resolve(cwd, "ml", "digit-recognizer")
    : path.resolve(cwd, "server", "ml", "digit-recognizer");
}

function toPredictionError(stderr: string) {
  if (stderr.includes("ModuleNotFoundError") || stderr.includes("No module named")) {
    return new PythonDependencyError("Python dependencies for digit recognition are missing", {
      installHint: "Install torch, torchvision, and Pillow for the Python interpreter used by PYTHON_BIN."
    });
  }

  return new Error(stderr.trim() || "Digit prediction failed");
}

function runPrediction(imagePath: string) {
  const scriptDir = mlDir();

  return new Promise<DigitRecognitionResult>((resolve, reject) => {
    const child = spawn(env.PYTHON_BIN, ["predict.py", imagePath], {
      cwd: scriptDir,
      windowsHide: true
    });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", reject);

    child.on("close", (code) => {
      if (code !== 0) {
        reject(toPredictionError(stderr || `Digit prediction exited with code ${code}`));
        return;
      }

      try {
        resolve(predictionSchema.parse(JSON.parse(stdout)));
      } catch (error) {
        reject(error);
      }
    });
  });
}

export async function recognizeDigit(input: DigitRecognitionInput): Promise<DigitRecognitionResult> {
  if (!supportedMimeTypes.has(input.mimetype)) {
    throw new ValidationError("Unsupported image type");
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "toolsbox-digit-"));
  const imagePath = path.join(tempDir, `digit${extensionFor(input.filename, input.mimetype)}`);

  try {
    await writeFile(imagePath, input.buffer);
    return await runPrediction(imagePath);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}
