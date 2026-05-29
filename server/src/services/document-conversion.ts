import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { DependencyMissingError, ValidationError } from "../utils/errors.js";

export type TargetDocumentFormat = "pdf" | "docx";

export type DocumentConversionInput = {
  filename: string;
  buffer: Buffer;
  targetFormat: TargetDocumentFormat;
};

export type DocumentConversionResult = {
  filename: string;
  mimeType: string;
  buffer: Buffer;
};

const wordExtensions = new Set([".doc", ".docx"]);
const documentExtensions = new Set([".doc", ".docx", ".pdf"]);

const converterCommands = [
  "soffice",
  "libreoffice",
  "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
  "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe"
];

function extensionFor(filename: string) {
  return path.extname(filename).toLowerCase();
}

function outputMimeType(targetFormat: TargetDocumentFormat) {
  return targetFormat === "pdf"
    ? "application/pdf"
    : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
}

function outputName(filename: string, targetFormat: TargetDocumentFormat) {
  const basename = path.basename(filename, path.extname(filename)).replace(/[^\w.-]+/g, "-") || "converted";
  return `${basename}.${targetFormat}`;
}

function validateConversion(filename: string, targetFormat: TargetDocumentFormat) {
  const extension = extensionFor(filename);

  if (!documentExtensions.has(extension)) {
    throw new ValidationError("Unsupported document type");
  }

  if (targetFormat === "pdf" && !wordExtensions.has(extension)) {
    throw new ValidationError("PDF output requires a .doc or .docx input");
  }

  if (targetFormat === "docx" && extension !== ".pdf") {
    throw new ValidationError("DOCX output requires a .pdf input");
  }
}

async function runCommand(command: string, args: string[], timeoutMs = 60_000) {
  return await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stderr = "";

    const timeout = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error("Conversion timed out"));
    }, timeoutMs);

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", (error: NodeJS.ErrnoException) => {
      clearTimeout(timeout);
      reject(error);
    });

    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr.trim() || `Conversion command exited with code ${code}`));
    });
  });
}

async function findConverterCommand() {
  for (const command of converterCommands) {
    try {
      await runCommand(command, ["--version"], 10_000);
      return command;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code && code !== "ENOENT") {
        return command;
      }
    }
  }

  throw new DependencyMissingError("LibreOffice is required for document conversion", {
    installHint: "Install LibreOffice and make sure soffice is available in PATH."
  });
}

export async function convertDocument(input: DocumentConversionInput): Promise<DocumentConversionResult> {
  validateConversion(input.filename, input.targetFormat);

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "toolsbox-convert-"));
  const outputDir = path.join(tempDir, "out");
  const sourcePath = path.join(tempDir, `input${extensionFor(input.filename)}`);
  const convertedPath = path.join(outputDir, `input.${input.targetFormat}`);

  try {
    await mkdir(outputDir);
    await writeFile(sourcePath, input.buffer);

    const command = await findConverterCommand();
    await runCommand(command, [
      "--headless",
      "--convert-to",
      input.targetFormat,
      "--outdir",
      outputDir,
      sourcePath
    ]);

    return {
      filename: outputName(input.filename, input.targetFormat),
      mimeType: outputMimeType(input.targetFormat),
      buffer: await readFile(convertedPath)
    };
  } catch (error) {
    if (error instanceof DependencyMissingError || error instanceof ValidationError) {
      throw error;
    }

    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      throw new DependencyMissingError("LibreOffice is required for document conversion", {
        installHint: "Install LibreOffice and make sure soffice is available in PATH."
      });
    }

    throw error;
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}
