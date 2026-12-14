import {
  decryptBackupInline,
  encryptBackupInline,
  InvalidEnvelopeError,
  WrongPasswordError,
  type EncryptedBackup,
} from './backup-crypto-impl';
import type { WorkerRequest, WorkerResponse } from './backup-crypto.worker';

export * from './backup-crypto-impl';
export { decryptBackupInline, encryptBackupInline };

/**
 * Entry points of the backup crypto. The key derivation takes about a second, so it runs in a
 * Web Worker of our own origin (CSP `worker-src 'self'`); without `Worker` (tests, very old
 * browsers) or when the worker cannot start, the same code runs inline. The envelope is identical
 * either way (`randen-encrypted`, ADR-0017).
 */
type Request =
  | { op: 'encrypt'; plain: string; password: string }
  | {
      op: 'decrypt';
      envelope: EncryptedBackup;
      password: string;
    };

/** Thrown when the worker itself is unusable (not when the password is wrong). */
class WorkerUnavailableError extends Error {}

function runInWorker(request: Request): Promise<string> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./backup-crypto.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch {
      reject(new WorkerUnavailableError());
      return;
    }
    const finish = () => {
      worker.terminate();
    };
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      finish();
      const response = event.data;
      if (response.ok) {
        resolve(response.text);
      } else if (response.error === 'wrong-password') {
        reject(new WrongPasswordError());
      } else if (response.error === 'invalid-envelope') {
        reject(new InvalidEnvelopeError());
      } else {
        reject(new WorkerUnavailableError());
      }
    };
    worker.onerror = () => {
      finish();
      reject(new WorkerUnavailableError());
    };
    worker.onmessageerror = () => {
      finish();
      reject(new WorkerUnavailableError());
    };
    worker.postMessage({ id: 1, ...request } satisfies WorkerRequest);
  });
}

async function run(request: Request, inline: () => Promise<string>): Promise<string> {
  if (typeof Worker === 'undefined') {
    return inline();
  }
  try {
    return await runInWorker(request);
  } catch (error) {
    if (error instanceof WorkerUnavailableError) {
      return inline();
    }
    throw error;
  }
}

/** Encrypts the backup text and returns the envelope as JSON text (off the main thread). */
export function encryptBackup(plain: string, password: string): Promise<string> {
  return run({ op: 'encrypt', plain, password }, () => encryptBackupInline(plain, password));
}

/** Returns the original backup text; throws `WrongPasswordError` if it does not open. */
export function decryptBackup(envelope: EncryptedBackup, password: string): Promise<string> {
  return run({ op: 'decrypt', envelope, password }, () => decryptBackupInline(envelope, password));
}
