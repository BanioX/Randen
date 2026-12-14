import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  decryptBackup,
  decryptBackupInline,
  encryptBackup,
  encryptBackupInline,
  readEnvelope,
  WrongPasswordError,
  type EncryptedBackup,
} from './backup-crypto';
import type { WorkerRequest, WorkerResponse } from './backup-crypto.worker';

const plain = JSON.stringify({ format: 'randen-backup', items: [{ name: 'Rüebli' }] });
const password = 'correct horse';

const open = (text: string): EncryptedBackup => {
  const envelope = readEnvelope(JSON.parse(text));
  if (typeof envelope === 'string') {
    throw new Error(`not an envelope: ${envelope}`);
  }
  return envelope;
};

/**
 * jsdom has no Worker. This stand-in loads the real worker module, which sets `self.onmessage`
 * and answers with `self.postMessage`, and wires both ends together in-process.
 */
function installFakeWorker(): { created: () => number } {
  let created = 0;
  class FakeWorker {
    onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null;
    onerror: (() => void) | null = null;
    onmessageerror: (() => void) | null = null;
    constructor() {
      created += 1;
    }
    postMessage(request: WorkerRequest): void {
      void (async () => {
        await import('./backup-crypto.worker');
        const handler = (self as unknown as { onmessage: (e: MessageEvent) => Promise<void> })
          .onmessage;
        const reply = vi.spyOn(self, 'postMessage').mockImplementation(((message: unknown) => {
          this.onmessage?.({ data: message } as MessageEvent<WorkerResponse>);
        }) as typeof self.postMessage);
        await handler({ data: request } as MessageEvent);
        reply.mockRestore();
      })();
    }
    terminate(): void {
      /* nothing to stop */
    }
  }
  vi.stubGlobal('Worker', FakeWorker);
  return { created: () => created };
}

describe('backup crypto in a worker', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes the same envelope shape as the inline path and the two open each other', async () => {
    const fake = installFakeWorker();
    const viaWorker = open(await encryptBackup(plain, password));
    expect(fake.created()).toBe(1);
    vi.unstubAllGlobals();
    const inline = open(await encryptBackupInline(plain, password));

    expect(Object.keys(viaWorker)).toEqual(Object.keys(inline));
    expect(Object.keys(viaWorker.kdf)).toEqual(Object.keys(inline.kdf));
    expect(viaWorker.kdf.hash).toBe(inline.kdf.hash);
    expect(viaWorker.kdf.iterations).toBe(600_000);
    expect(viaWorker.kdf.iterations).toBe(inline.kdf.iterations);

    // Inline opens the worker's file, and the worker opens the inline file.
    expect(await decryptBackupInline(viaWorker, password)).toBe(plain);
    installFakeWorker();
    expect(await decryptBackup(inline, password)).toBe(plain);
  });

  it('keeps the error types across the worker boundary', async () => {
    installFakeWorker();
    vi.unstubAllGlobals();
    const sealed = open(await encryptBackupInline(plain, password));
    installFakeWorker();
    await expect(decryptBackup(sealed, 'wrong horse')).rejects.toBeInstanceOf(WrongPasswordError);
  });

  it('falls back to inline when the worker cannot be created', async () => {
    vi.stubGlobal('Worker', function BlockedWorker() {
      throw new Error('blocked');
    });
    const text = await encryptBackup(plain, password);
    expect(await decryptBackup(open(text), password)).toBe(plain);
  });

  it('falls back to inline when the worker fails to load', async () => {
    vi.stubGlobal(
      'Worker',
      class {
        onerror: (() => void) | null = null;
        postMessage(): void {
          queueMicrotask(() => this.onerror?.());
        }
        terminate(): void {
          /* nothing to stop */
        }
      },
    );
    const text = await encryptBackup(plain, password);
    expect(await decryptBackup(open(text), password)).toBe(plain);
  });
});
