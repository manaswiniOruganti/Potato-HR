import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  formatFileSize,
} from '../shared/constants.ts';

export type SupportedFormat = 'pdf' | 'docx' | 'txt';

export type FileValidationErrorCode =
  | 'UNSUPPORTED_FORMAT'
  | 'FILE_TOO_LARGE'
  | 'EMPTY_FILE'
  | 'CONTENT_MISMATCH'
  | 'CORRUPTED_FILE';

export interface FileValidationFailure {
  ok: false;
  code: FileValidationErrorCode;
  title: string;
  message: string;
  actionHint: string;
}

export interface FileValidationSuccess {
  ok: true;
  format: SupportedFormat;
  extension: '.pdf' | '.docx' | '.txt';
}

export type FileValidationResult = FileValidationSuccess | FileValidationFailure;

export function getExtension(filename: string): string {
  const clean = filename.trim().toLowerCase();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1) return '';
  return clean.slice(lastDot);
}

export function validateFileMetadata(file: {
  name: string;
  size: number;
  type?: string;
}): FileValidationResult {
  const ext = getExtension(file.name);

  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return {
      ok: false,
      code: 'UNSUPPORTED_FORMAT',
      title: 'Potato cannot chew this file format',
      message: `"${file.name}" isn't a supported resume format.`,
      actionHint: 'Upload a PDF (.pdf), Word document (.docx), or plain text file (.txt).',
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      code: 'EMPTY_FILE',
      title: 'This file is completely empty',
      message: `"${file.name}" is 0 bytes — either an accidental click or a minimalist art piece.`,
      actionHint: 'Export your resume again and upload a file that contains text.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      code: 'FILE_TOO_LARGE',
      title: 'That resume is heavier than a sack of potatoes',
      message: `"${file.name}" is ${formatFileSize(file.size)}, which exceeds our ${formatFileSize(MAX_FILE_SIZE_BYTES)} limit.`,
      actionHint: 'Compress embedded images or export a leaner PDF under 5 MB.',
    };
  }

  const format: SupportedFormat =
    ext === '.pdf' ? 'pdf' : ext === '.docx' ? 'docx' : 'txt';

  return {
    ok: true,
    format,
    extension: ext as '.pdf' | '.docx' | '.txt',
  };
}

/**
 * Inspects leading bytes (magic numbers) to confirm the file content genuinely
 * matches its extension before passing it to document parsers.
 */
export function validateFileSignature(
  format: SupportedFormat,
  bytes: Uint8Array,
  filename: string
): FileValidationResult {
  if (bytes.length === 0) {
    return {
      ok: false,
      code: 'EMPTY_FILE',
      title: 'This file is completely empty',
      message: `"${filename}" has no readable bytes.`,
      actionHint: 'Select a non-empty PDF, DOCX, or TXT resume file.',
    };
  }

  if (format === 'pdf') {
    // Allow optional UTF-8 BOM or whitespace before %PDF- (some tools prepend bytes)
    const headLimit = Math.min(bytes.length, 1024);
    let foundPdfHeader = false;
    for (let i = 0; i <= headLimit - 5; i++) {
      if (
        bytes[i] === 0x25 && // %
        bytes[i + 1] === 0x50 && // P
        bytes[i + 2] === 0x44 && // D
        bytes[i + 3] === 0x46 && // F
        bytes[i + 4] === 0x2d // -
      ) {
        foundPdfHeader = true;
        break;
      }
    }
    if (!foundPdfHeader) {
      return {
        ok: false,
        code: 'CONTENT_MISMATCH',
        title: 'This file is wearing a PDF costume',
        message: `"${filename}" ends in .pdf, but its contents are not a valid PDF document.`,
        actionHint: 'Re-export your resume properly as a PDF, or try uploading a DOCX or TXT version.',
      };
    }
    return { ok: true, format: 'pdf', extension: '.pdf' };
  }

  if (format === 'docx') {
    // DOCX files are OpenXML ZIP archives starting with PK\x03\x04 (or empty/spanned PK headers)
    const isZip =
      bytes.length >= 4 &&
      bytes[0] === 0x50 && // P
      bytes[1] === 0x4b && // K
      (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
      (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08);

    if (!isZip) {
      return {
        ok: false,
        code: 'CONTENT_MISMATCH',
        title: 'Not a genuine DOCX document',
        message: `"${filename}" looks corrupted or might be an older .doc file renamed to .docx.`,
        actionHint: 'Open it in Word or Google Docs and re-save as .docx or export to PDF.',
      };
    }
    return { ok: true, format: 'docx', extension: '.docx' };
  }

  // Plain text guard: reject clearly binary files containing null bytes in the first 4 KB
  const inspectLength = Math.min(bytes.length, 4096);
  for (let i = 0; i < inspectLength; i++) {
    if (bytes[i] === 0x00) {
      return {
        ok: false,
        code: 'CONTENT_MISMATCH',
        title: 'This TXT file looks suspiciously binary',
        message: `"${filename}" contains binary data instead of readable plain text.`,
        actionHint: 'Upload a UTF-8 plain text resume, PDF, or DOCX document.',
      };
    }
  }

  return { ok: true, format: 'txt', extension: '.txt' };
}
