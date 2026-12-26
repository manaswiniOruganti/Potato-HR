import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_FILE_SIZE_BYTES } from '../src/shared/constants.ts';
import { validateFileMetadata, validateFileSignature } from '../src/utils/fileValidation.ts';

test('accepts supported PDF, DOCX, and TXT metadata', () => {
  assert.equal(validateFileMetadata({ name: 'resume.pdf', size: 1024 }).ok, true);
  assert.equal(validateFileMetadata({ name: 'resume.DOCX', size: 2048 }).ok, true);
  assert.equal(validateFileMetadata({ name: 'resume.txt', size: 512 }).ok, true);
});

test('rejects unsupported file extensions', () => {
  const res = validateFileMetadata({ name: 'resume.png', size: 1024 });
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.code, 'UNSUPPORTED_FORMAT');
});

test('rejects empty files and files exceeding 5 MB', () => {
  const empty = validateFileMetadata({ name: 'blank.pdf', size: 0 });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.code, 'EMPTY_FILE');

  const big = validateFileMetadata({ name: 'huge.pdf', size: MAX_FILE_SIZE_BYTES + 1 });
  assert.equal(big.ok, false);
  if (!big.ok) assert.equal(big.code, 'FILE_TOO_LARGE');
});

test('validates magic bytes for PDF, DOCX, and TXT', () => {
  const pdfBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj');
  assert.equal(validateFileSignature('pdf', pdfBytes, 'ok.pdf').ok, true);

  const fakePdf = new TextEncoder().encode('hello world');
  const fakePdfRes = validateFileSignature('pdf', fakePdf, 'fake.pdf');
  assert.equal(fakePdfRes.ok, false);
  if (!fakePdfRes.ok) assert.equal(fakePdfRes.code, 'CONTENT_MISMATCH');

  const docxZip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
  assert.equal(validateFileSignature('docx', docxZip, 'ok.docx').ok, true);

  const badDocx = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]);
  assert.equal(validateFileSignature('docx', badDocx, 'old.doc.docx').ok, false);

  const validTxt = new TextEncoder().encode('Alex Smith\nFrontend Developer');
  assert.equal(validateFileSignature('txt', validTxt, 'resume.txt').ok, true);

  const binaryTxt = new Uint8Array([0x41, 0x00, 0x42, 0x43]);
  assert.equal(validateFileSignature('txt', binaryTxt, 'bin.txt').ok, false);
});
