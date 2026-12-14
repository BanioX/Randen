import { describe, expect, it } from 'vitest';
import { FileTooLargeError, MAX_BACKUP_BYTES, readTextFile } from './files';

/** A blob that only says it is large: the test needs no memory for it. */
function sized(size: number): Blob {
  const blob = new Blob(['{}']);
  Object.defineProperty(blob, 'size', { value: size });
  return blob;
}

describe('readTextFile', () => {
  it('reads a file of a backup size', async () => {
    await expect(readTextFile(new Blob(['{"format":"randen-backup"}']))).resolves.toBe(
      '{"format":"randen-backup"}',
    );
  });

  it('reads a file exactly at the limit', async () => {
    await expect(readTextFile(sized(MAX_BACKUP_BYTES))).resolves.toBe('{}');
  });

  it('refuses a file over the limit without reading it', async () => {
    await expect(readTextFile(sized(MAX_BACKUP_BYTES + 1))).rejects.toBeInstanceOf(
      FileTooLargeError,
    );
  });
});
