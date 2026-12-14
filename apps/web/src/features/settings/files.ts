/**
 * Files in and out of the app (ADR-0006, SE-10 and SE-11): a backup is saved where the person
 * chooses (`ui/share-file.ts`: a download, or the share sheet in the installed iOS app,
 * ADR-0019), and read from the file they picked. Nothing is sent anywhere.
 */

/**
 * The largest backup file the app reads (ADR-0038). Photos are capped (`ui/photo.ts`), so a real
 * backup stays far below; a video or a disk image picked by mistake would freeze the tab.
 */
export const MAX_BACKUP_BYTES = 100 * 1024 * 1024;

/** The file is larger than any backup of the app; it is not read. */
export class FileTooLargeError extends Error {
  constructor() {
    super('file too large for a backup');
    this.name = 'FileTooLargeError';
  }
}

/** Reads a file the person picked, as text (SE-11); refuses one over `MAX_BACKUP_BYTES`. */
export async function readTextFile(file: Blob): Promise<string> {
  if (file.size > MAX_BACKUP_BYTES) {
    throw new FileTooLargeError();
  }
  return file.text();
}
