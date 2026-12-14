import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRAND, brandHtml } from './brand';
import { parseHeadersFile } from '../scripts/static-headers.ts';

/**
 * «Nichts verlässt das Gerät» (ADR-0006) and «nie in Suchmaschinen», proven on the two files the
 * host serves as they are: `public/_headers` (response headers) and `index.html`. The E2E smoke
 * test checks the same headers on the running app; this test fails earlier and without a browser.
 */
const webRoot = resolve(import.meta.dirname, '..');
const headersFile = readFileSync(resolve(webRoot, 'public', '_headers'), 'utf8');
const html = brandHtml(readFileSync(resolve(webRoot, 'index.html'), 'utf8'));
const rules = parseHeadersFile(headersFile);

/** The headers a path gets, names in lower case; later rules win as on the host. */
function headersFor(path: string): Map<string, string> {
  const headers = new Map<string, string>();
  for (const rule of rules.filter(({ pattern }) => pattern.test(path))) {
    for (const [name, value] of rule.headers) {
      headers.set(name.toLowerCase(), value);
    }
  }
  return headers;
}

/** A policy as `directive → sources`. */
function directives(policy: string): Map<string, string[]> {
  return new Map(
    policy
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .filter((words) => words[0] !== undefined && words[0] !== '')
      .map(([name = '', ...sources]) => [name, sources]),
  );
}

const policy = headersFor('/').get('content-security-policy') ?? '';
const csp = directives(policy);

describe('response headers (public/_headers)', () => {
  it('gives every path the same policy: pages, assets and the service worker', () => {
    expect(policy).not.toBe('');
    for (const path of ['/stock', '/menu/card-1', '/assets/index-abc.js', '/sw.js', '/icon.svg']) {
      expect(headersFor(path).get('content-security-policy'), path).toBe(policy);
      expect(headersFor(path).get('x-robots-tag'), path).toMatch(/\bnoindex\b/);
    }
  });

  it("loads everything from the app's own origin by default", () => {
    expect(csp.get('default-src')).toEqual(["'self'"]);
    expect(csp.get('script-src')).toEqual(["'self'"]);
    expect(csp.get('font-src')).toEqual(["'self'"]);
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('base-uri')).toEqual(["'self'"]);
    expect(csp.get('form-action')).toEqual(["'self'"]);
  });

  it('allows no media, no frames and no plug-ins: the app uses none', () => {
    expect(csp.get('media-src')).toEqual(["'none'"]);
    expect(csp.get('frame-src')).toEqual(["'none'"]);
    expect(csp.get('object-src')).toEqual(["'none'"]);
  });

  it('runs scripts and styles from its own files only, never inline or eval', () => {
    // `index.html` has no inline script or style (tested below), so none has to be allowed.
    expect(csp.get('style-src')).toEqual(["'self'"]);
    expect(csp.get('script-src')).toEqual(["'self'"]);
    expect(policy).not.toMatch(
      /unsafe-(inline|eval)|wasm-unsafe-eval|strict-dynamic|nonce-|sha\d+-/,
    );
  });

  it('lets only photos and files made on the device in as images', () => {
    expect(csp.get('img-src')).toEqual(["'self'", 'data:', 'blob:']);
  });

  it('runs workers and the manifest from its own origin: the service worker and the PWA', () => {
    expect(csp.get('worker-src')).toEqual(["'self'"]);
    expect(csp.get('manifest-src')).toEqual(["'self'"]);
  });

  it('refuses other sites\u2019 requests: HSTS, resource policy, opener and sniffing', () => {
    const headers = headersFor('/');
    expect(headers.get('strict-transport-security')).toMatch(/max-age=\d{7,}/);
    expect(headers.get('cross-origin-resource-policy')).toBe('same-origin');
    expect(headers.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('x-permitted-cross-domain-policies')).toBe('none');
  });

  it('sends no referrer to other sites', () => {
    expect(headersFor('/').get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  });

  it("talks to no server but its own: connect-src is 'self' and nothing else", () => {
    expect(csp.get('connect-src')).toEqual(["'self'"]);
  });

  it('names no foreign origin, no wildcard and no unsafe source in any directive', () => {
    expect(policy).not.toMatch(/\b(https?|wss?):/i);
    expect(policy).not.toContain('*');
    // Local data only: `data:` and `blob:` are photos and files that never left the device.
    const local = new Set(["'self'", "'none'", 'data:', 'blob:']);
    for (const [name, sources] of csp) {
      expect(sources.length, name).toBeGreaterThan(0);
      for (const source of sources) {
        expect(local, `${name} ${source}`).toContain(source);
      }
    }
    for (const name of ['default-src', 'script-src', 'connect-src', 'font-src', 'style-src']) {
      expect(csp.get(name), name).not.toContain('data:');
      expect(csp.get(name), name).not.toContain('blob:');
    }
  });

  it('cannot be framed by another site', () => {
    expect(csp.get('frame-ancestors')).toEqual(["'none'"]);
    expect(headersFor('/').get('x-frame-options')).toBe('DENY');
  });

  it('is reached over HTTPS only, for a year, without binding other hosts of the domain', () => {
    const hsts = headersFor('/').get('strict-transport-security') ?? '';
    expect(hsts).toBe('max-age=31536000');
    expect(headersFor('/assets/index-abc.js').get('strict-transport-security')).toBe(hsts);
  });

  it('stays out of search engines', () => {
    expect(headersFor('/').get('x-robots-tag')).toMatch(/\bnoindex\b/);
    expect(headersFor('/').get('x-robots-tag')).toMatch(/\bnofollow\b/);
  });

  it('asks for the camera only, and only for itself', () => {
    const permissions = headersFor('/').get('permissions-policy') ?? '';
    expect(permissions).toContain('camera=(self)');
    expect(permissions).toContain('microphone=()');
    expect(permissions).toContain('geolocation=()');
    expect(permissions).toContain('payment=()');
    expect(permissions).toContain('usb=()');
    // Chrome warns about names it does not know (e.g. bluetooth), which shows in the console.
    expect(permissions).not.toContain('bluetooth');
    // Only the camera is ever granted, and only to the app itself.
    expect([...permissions.matchAll(/([a-z-]+)=\(([^)]*)\)/g)].filter((m) => m[2] !== '')).toEqual([
      expect.arrayContaining(['camera=(self)', 'camera', 'self']),
    ]);
  });
});

describe('index.html', () => {
  const page = new DOMParser().parseFromString(html, 'text/html');

  it('tells search engines not to index the app', () => {
    const robots = page.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
    expect(robots).toMatch(/\bnoindex\b/);
    expect(robots).toMatch(/\bnofollow\b/);
  });

  it('loads no script, style sheet, font or image from another origin', () => {
    const references = [...page.querySelectorAll('[src], [href], [srcset], [action]')].flatMap(
      (element) =>
        ['src', 'href', 'srcset', 'action']
          .map((name) => element.getAttribute(name))
          .filter((value) => value !== null)
          // `srcset` holds several addresses, each with a size after a space.
          .flatMap((value) => value.split(',').map((part) => part.trim().split(/\s+/)[0] ?? '')),
    );
    expect(references.length).toBeGreaterThan(0);
    const here = 'https://app.invalid';
    for (const reference of references) {
      // `/icon.svg` and `icon.svg` stay here; `https://…`, `//host/…` and `data:` do not.
      expect(new URL(reference, `${here}/`).origin, reference).toBe(here);
    }
    // Nothing hides in the text of the file either (a preconnect, an @import, a comment).
    // The XML namespaces of an inline drawing are names, not addresses that get loaded.
    const text = html.replaceAll(/http:\/\/www\.w3\.org\/[\w/.#-]*/g, '');
    expect(text).not.toMatch(/\b(https?|wss?):\/\//i);
    expect(text).not.toMatch(/(src|href)\s*=\s*["']?\/\//i);
  });

  it('has no inline script or style: the policy would block them', () => {
    for (const script of page.querySelectorAll('script')) {
      expect(script.getAttribute('src'), script.outerHTML).not.toBeNull();
      expect(script.textContent.trim(), script.outerHTML).toBe('');
    }
    expect(page.querySelectorAll('style')).toHaveLength(0);
    expect(page.querySelectorAll('[style]')).toHaveLength(0);
    expect(page.querySelectorAll('meta[http-equiv="refresh" i]')).toHaveLength(0);
  });

  it('is called «Onestrand Kitchen» and speaks Swiss German', () => {
    expect(page.title).toBe(BRAND.name);
    expect(
      page.querySelector('meta[name="apple-mobile-web-app-title"]')?.getAttribute('content'),
    ).toBe(BRAND.shortName);
    expect(page.documentElement.lang).toBe('de-CH');
  });
});

describe('imported and typed text is only ever shown as text', () => {
  /** Every source file of the app and of the core, without tests. */
  function sources(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = resolve(dir, entry.name);
      if (entry.isDirectory()) {
        return entry.name === 'node_modules' ? [] : sources(path);
      }
      return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
    });
  }

  it('uses no way to turn text into markup or code', () => {
    const forbidden =
      /dangerouslySetInnerHTML|\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write\(|\beval\(|new Function\(|setTimeout\(\s*['"`]/;
    const files = [
      ...sources(resolve(webRoot, 'src')),
      ...sources(resolve(webRoot, '..', '..', 'packages', 'core', 'src')),
    ];
    expect(files.length).toBeGreaterThan(100);
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(forbidden);
    }
  });
});

describe('service worker (vite.config.ts)', () => {
  const config = readFileSync(resolve(webRoot, 'vite.config.ts'), 'utf8');

  it('caches only the files of the build, and nothing at run time', () => {
    // No `runtimeCaching`: no request made while the app runs is ever stored by the worker, so
    // no answer with kitchen data and no foreign address can end up in a cache. The data lives in
    // IndexedDB, which a service worker never sees.
    expect(config).not.toMatch(/runtimeCaching|urlPattern|StaleWhileRevalidate|NetworkFirst/);
    expect(config).not.toMatch(/additionalManifestEntries|importScripts|https?:\/\//);
    const patterns = /globPatterns:\s*\[([^\]]*)\]/.exec(config)?.[1] ?? '';
    expect(patterns).toContain('js');
    expect(patterns).not.toMatch(/json|csv|jpe?g|webp|pdf|\*\*\/\*['"]/);
  });

  it('waits for the tap on «Neu laden» (ADR-0041), and the old chunks are dropped', () => {
    expect(config).toContain("registerType: 'prompt'");
    expect(config).not.toContain("registerType: 'autoUpdate'");
    expect(config).not.toContain('cleanupOutdatedCaches: false');
  });
});
