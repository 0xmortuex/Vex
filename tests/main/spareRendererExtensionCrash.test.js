// @vitest-environment node
//
// "Vex closed by itself" (2026-11 to 12, four dumps; reproduced 2026-12-13): a page's speculation-rules prefetch made
// Chromium warm a spare renderer, Chromium gave that spare to an extension's service worker without asking Electron,
// and its final check stopped the whole app ("Unsuitable process reused for site"). main.js turns that spare off.
// Chromium honours only the LAST --enable-features, so the param must sit in the one enable-features list, and both
// spare sources (prefetch and the always-kept one) must stay off. main.js cannot run outside Electron: read as text.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const MAIN = fs.readFileSync(path.join(__dirname, '../../src/main.js'), 'utf8');
const switchCalls = (name) => [...MAIN.matchAll(new RegExp(`^app\\.commandLine\\.appendSwitch\\('${name}',\\s*([^)]*)\\)`, 'gm'))].map(m => m[1]);

describe('no spare renderer for an extension worker to be handed', () => {
  it('the prefetch spare is off, in the one enable-features list', () => {
    const calls = switchCalls('enable-features');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('PrefetchUseContentRefactor:start_spare_renderer/false');
  });

  it('the spare Chromium keeps at all times stays off as well', () => {
    expect(MAIN).toMatch(/let _disableFeatures = 'SpareRendererForSitePerProcess';/);
    expect(switchCalls('disable-features')).toEqual(['_disableFeatures']);
  });
});
