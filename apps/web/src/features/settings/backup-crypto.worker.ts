/// <reference lib="webworker" />
import {
  decryptBackupInline,
  encryptBackupInline,
  InvalidEnvelopeError,
  WrongPasswordError,
  type EncryptedBackup,
} from './backup-crypto-impl';

/**
 * Runs the slow key derivation (PBKDF2, 600000 rounds) off the main thread, so the tab stays
 * responsive while a backup is sealed or opened. Same code as the inline path, same envelope.
 * No network, no storage: only the messages below (ADR-0006).
 */
export type WorkerRequest =
  | { id: number; op: 'encrypt'; plain: string; password: string }
  | { id: number; op: 'decrypt'; envelope: EncryptedBackup; password: string };

export type WorkerResponse =
  | { id: number; ok: true; text: string }
  | { id: number; ok: false; error: 'wrong-password' | 'invalid-envelope' | 'failed' };

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  try {
    const text =
      request.op === 'encrypt'
        ? await encryptBackupInline(request.plain, request.password)
        : await decryptBackupInline(request.envelope, request.password);
    self.postMessage({ id: request.id, ok: true, text } satisfies WorkerResponse);
  } catch (error) {
    const kind =
      error instanceof WrongPasswordError
        ? 'wrong-password'
        : error instanceof InvalidEnvelopeError
          ? 'invalid-envelope'
          : 'failed';
    self.postMessage({ id: request.id, ok: false, error: kind } satisfies WorkerResponse);
  }
};
