/**
 * Files in and out of the app (ADR-0006, SE-10 and SE-11): a backup is saved where the person
 * chooses (`ui/share-file.ts`: a download, or the share sheet in the installed iOS app,
 * ADR-0019), and read from the file they picked. Nothing is sent anywhere.
 */

/**
 * The largest backup file the app reads: 200 MB. Photos are the bulk (under 700 KB each), so even a
 * very full kitchen stays far below; a file beyond this would freeze the tab or run out of memory
 * while parsing, so it is refused by its size, before a single byte is read.
 */
export const MAX_BACKUP_BYTES = 200 * 1024 * 1024;

/** The file is larger than `MAX_BACKUP_BYTES`. */
export class FileTooLargeError extends Error {
  constructor() {
    super('file too large');
    this.name = 'FileTooLargeError';
  }
}

/** Reads a file the person picked, as text (SE-11). Refuses an oversized file unread. */
export function readTextFile(file: Blob): Promise<string> {
  if (file.size > MAX_BACKUP_BYTES) {
    return Promise.reject(new FileTooLargeError());
  }
  return file.text();
}
