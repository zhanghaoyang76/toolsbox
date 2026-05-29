# Document Conversion and Watermark Repair Tools Design

## Summary

Add two backend-backed tools to the existing product lab tools section:

- Word/PDF conversion for `.doc`, `.docx`, and `.pdf` files.
- Image watermark repair through user-selected regions on images the user has the right to edit.

The first version should provide real frontend flows and real backend API contracts. Document conversion may depend on locally installed command-line tools such as LibreOffice. When those tools are unavailable, the API should return a clear dependency error instead of pretending conversion succeeded.

## Goals

- Add two new entries to the tools index and tool sidebar.
- Reuse the existing Next.js tool page pattern and visual language.
- Route file-processing work through the Fastify backend.
- Keep upload, processing, error, and download states clear to the user.
- Keep processing services isolated from route handlers so future engines can be swapped in.

## Non-Goals

- No accounts, quotas, payment, or persisted job history.
- No cloud storage.
- No OCR-based PDF reconstruction in the first version.
- No automatic watermark detection in the first version.
- No promise that protected, scanned, or layout-heavy PDFs convert perfectly.
- No support for removing watermarks from images the user does not have rights to edit.

## Tools

### Word/PDF Conversion

Route: `/tools/word-pdf`

Supported first-version actions:

- Word to PDF: `.doc` or `.docx` input, `.pdf` output.
- PDF to Word: `.pdf` input, `.docx` output.

UI behavior:

- User selects a file.
- User chooses the target format.
- UI validates extension before upload.
- User submits the file to the backend.
- UI shows processing, success, and error states.
- On success, UI exposes a download button for the converted file.

Backend behavior:

- Endpoint: `POST /api/convert/document`
- Accepts multipart form data with `file` and `targetFormat`.
- Validates file extension and target format.
- Stores the upload in a temporary workspace.
- Runs the configured conversion command.
- Returns the converted file as a download response.
- Cleans temporary files after response handling where practical.

If LibreOffice or another required local dependency is unavailable, the endpoint returns a structured error with code `CONVERSION_DEPENDENCY_MISSING`.

### Image Watermark Repair

Route: `/tools/watermark-remove`

Supported first-version action:

- User uploads a PNG, JPEG, or WebP image.
- User draws one or more rectangular regions over areas they want repaired.
- Backend applies a conservative repair effect to the selected regions.
- User downloads the processed image.

UI behavior:

- User selects an image.
- UI renders an image preview.
- User drags to create repair rectangles.
- User can clear selected regions.
- User submits image and regions to the backend.
- UI shows processing, success, and error states.
- On success, UI exposes a download button.

Backend behavior:

- Endpoint: `POST /api/images/watermark-remove`
- Accepts multipart form data with `file` and `regions`.
- Validates image type and region bounds.
- Applies a simple deterministic repair pass to selected rectangles.
- Returns the processed image as a download response.

The first implementation should favor predictable behavior over a complex AI-like promise. A region blur or nearby-pixel fill is acceptable for version one as long as the UI does not describe it as automatic watermark removal.

## Architecture

Frontend additions:

- Add tool metadata in `data/tools.ts`.
- Add `/tools/word-pdf/page.tsx`.
- Add `/tools/watermark-remove/page.tsx`.
- Add `components/tools/document-converter.tsx`.
- Add `components/tools/watermark-repair.tsx`.

Backend additions:

- Register multipart upload support.
- Add `server/src/routes/conversion.routes.ts`.
- Add `server/src/routes/image.routes.ts`.
- Add `server/src/services/document-conversion.ts`.
- Add `server/src/services/image-repair.ts`.

Route handlers should only parse requests, call services, and shape responses. Conversion and image-processing details belong in services.

## Data Flow

Document conversion:

1. User selects a document in the browser.
2. Browser posts multipart data to `/api/convert/document`.
3. Fastify validates input.
4. Document conversion service writes temporary files and invokes the conversion engine.
5. API returns the converted file.
6. Browser creates a download link from the response blob.

Image repair:

1. User selects an image in the browser.
2. Browser renders a local preview and records selected rectangles.
3. Browser posts multipart data to `/api/images/watermark-remove`.
4. Fastify validates input and region bounds.
5. Image repair service processes selected regions.
6. API returns the processed image.
7. Browser creates a download link from the response blob.

## Error Handling

Frontend:

- Show unsupported file type before upload.
- Show missing file or missing target format inline.
- Disable submit buttons while processing.
- Preserve the selected file and options after recoverable errors.
- Render backend error messages without crashing the page.

Backend:

- Return `400` for invalid file type, invalid target format, missing file, or invalid regions.
- Return `503` for missing local conversion dependency.
- Return `500` for unexpected processing failures.
- Reuse the existing API error shape where possible.

## Testing Plan

- Run `npm run lint`.
- Run `npm run lint:api`.
- Verify both tools appear on `/tools` and in `ToolPageShell`.
- Verify unsupported files are rejected on the client.
- Verify backend rejects missing file, invalid target format, and invalid regions.
- Verify dependency-missing conversion errors are clear when local conversion tools are unavailable.
- Verify image repair returns a downloadable image for a valid image and region.
- Verify pages remain usable on desktop and mobile widths.

## Implementation Notes

- Keep this first version small and replaceable.
- Do not add a database or background queue.
- Do not introduce authentication.
- Prefer built-in Node APIs and small focused dependencies.
- Do not change existing tools except where the shared tools list naturally adds new entries.
