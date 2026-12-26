import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import { MIN_RESUME_CHARS } from '../shared/constants.ts';
import {
  type SupportedFormat,
  validateFileMetadata,
  validateFileSignature,
} from './fileValidation.ts';

// Bundle the PDF.js worker locally with Vite so extraction works offline & in production.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export type ExtractionErrorCode =
  | 'UNSUPPORTED_FORMAT'
  | 'FILE_TOO_LARGE'
  | 'EMPTY_FILE'
  | 'CONTENT_MISMATCH'
  | 'PASSWORD_PROTECTED'
  | 'SCANNED_PDF'
  | 'CORRUPTED_FILE'
  | 'TOO_SHORT';

export interface ExtractionSuccess {
  ok: true;
  text: string;
  format: SupportedFormat;
  pageCount?: number;
  wordCount: number;
  charCount: number;
  wasTruncated: boolean;
}

export interface ExtractionFailure {
  ok: false;
  code: ExtractionErrorCode;
  title: string;
  message: string;
  actionHint: string;
}

export type ExtractionResult = ExtractionSuccess | ExtractionFailure;

const MAX_EXTRACTED_CHARS = 30_000;

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

async function extractPdfText(buffer: ArrayBuffer): Promise<{ text: string; pageCount: number }> {
  // Pass a copy because PDF.js transfers the buffer to its Web Worker.
  const dataCopy = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({
    data: dataCopy,
    useSystemFonts: true,
  });

  try {
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];
    const maxPages = Math.min(pdf.numPages, 15);

    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const str = item.str;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = str;
        } else {
          currentLine += currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ')
            ? ` ${str}`
            : str;
        }
        if (y !== null) lastY = y;
      }

      if (currentLine.trim()) lines.push(currentLine.trim());
      if (lines.length > 0) {
        pageTexts.push(lines.join('\n'));
      }
      page.cleanup();
    }

    return {
      text: normalizeExtractedText(pageTexts.join('\n\n')),
      pageCount: pdf.numPages,
    };
  } finally {
    await loadingTask.destroy();
  }
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const result = await mammoth.extractRawText({ arrayBuffer: buffer.slice(0) });
  return normalizeExtractedText(result.value || '');
}

function extractTxtText(bytes: Uint8Array): string {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  return normalizeExtractedText(decoder.decode(bytes));
}

export async function extractResumeFromFile(file: File): Promise<ExtractionResult> {
  const metaCheck = validateFileMetadata(file);
  if (!metaCheck.ok) {
    return metaCheck;
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    return {
      ok: false,
      code: 'CORRUPTED_FILE',
      title: 'Could not read this file',
      message: `Your browser could not open "${file.name}".`,
      actionHint: 'Try re-downloading the file or picking a fresh copy from your device.',
    };
  }

  const bytes = new Uint8Array(buffer);
  const sigCheck = validateFileSignature(metaCheck.format, bytes, file.name);
  if (!sigCheck.ok) {
    return sigCheck;
  }

  let text = '';
  let pageCount: number | undefined;

  try {
    if (metaCheck.format === 'pdf') {
      const pdfResult = await extractPdfText(buffer);
      text = pdfResult.text;
      pageCount = pdfResult.pageCount;
    } else if (metaCheck.format === 'docx') {
      text = await extractDocxText(buffer);
    } else {
      text = extractTxtText(bytes);
    }
  } catch (err) {
    const errObj = err as { name?: string; message?: string; code?: number };
    const lowerMsg = String(errObj?.message || '').toLowerCase();

    if (
      metaCheck.format === 'pdf' &&
      (errObj?.name === 'PasswordException' ||
        lowerMsg.includes('password') ||
        lowerMsg.includes('encrypted'))
    ) {
      return {
        ok: false,
        code: 'PASSWORD_PROTECTED',
        title: 'This PDF is locked tight',
        message: 'Potato tried to open your PDF, but it requires a password.',
        actionHint: 'Remove the password protection and re-upload the unlocked PDF (or export as DOCX/TXT).',
      };
    }

    return {
      ok: false,
      code: 'CORRUPTED_FILE',
      title: 'Document extraction failed',
      message: `Potato couldn't unpack "${file.name}" — it may be damaged or saved in an unsupported layout.`,
      actionHint: 'Re-export your resume from Google Docs or Word as a standard PDF or DOCX and try again.',
    };
  }

  if (!text) {
    if (metaCheck.format === 'pdf') {
      return {
        ok: false,
        code: 'SCANNED_PDF',
        title: 'No selectable text found in this PDF',
        message:
          'Potato tried to read this PDF and found absolutely nothing. Is this a scanned image or an artistic blank page?',
        actionHint:
          'OCR for scanned PDFs is not included in this release. Export a text-based PDF directly from Word/Google Docs/Canva (with selectable text), or upload a DOCX/TXT file.',
      };
    }
    return {
      ok: false,
      code: 'EMPTY_FILE',
      title: 'This document appears to be blank',
      message: `We read "${file.name}", but found zero text inside it.`,
      actionHint: 'Make sure the file actually contains your resume text and upload again.',
    };
  }

  if (text.length < MIN_RESUME_CHARS) {
    if (metaCheck.format === 'pdf' && pageCount && pageCount >= 1) {
      return {
        ok: false,
        code: 'SCANNED_PDF',
        title: 'Almost no selectable text was found',
        message: `Only ${text.length} characters could be extracted from "${file.name}". It may be mostly scanned images or flattened graphics.`,
        actionHint:
          'Export a resume PDF with selectable text (not flattened images), or upload a DOCX or TXT version.',
      };
    }

    return {
      ok: false,
      code: 'TOO_SHORT',
      title: 'Too little resume text to roast fairly',
      message: `We found only ${text.length} characters (we need at least ${MIN_RESUME_CHARS}).`,
      actionHint: 'Upload your full resume so Potato has real bullet points to analyse.',
    };
  }

  const wasTruncated = text.length > MAX_EXTRACTED_CHARS;
  const finalText = wasTruncated ? text.slice(0, MAX_EXTRACTED_CHARS).trim() : text;

  return {
    ok: true,
    text: finalText,
    format: metaCheck.format,
    pageCount,
    wordCount: countWords(finalText),
    charCount: finalText.length,
    wasTruncated,
  };
}
