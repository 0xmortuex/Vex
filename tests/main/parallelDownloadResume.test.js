// Parallel downloading (main.js, enable-features) and "Pick up unfinished downloads after a restart"
// (download-resume.js) never meet: a parallel download's partial file has gaps, and carrying it on from
// the file's size would save a damaged file (measured 2026-12-16: 25.8 MB on disk, 13.3 MB received).
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const fs = require('fs'), path = require('path');
const MAIN = fs.readFileSync(path.join(__dirname, '../../src/main.js'), 'utf8');

const track = vi.fn(() => ({ id: 1 }));
require('../../src/main/download-resume.js').createResumeStore = () => ({ eligible: () => '', track, forget: vi.fn(), list: () => [] });
const { createDownloadService } = require('../../src/main/downloads.js');

function startDownload(parallel) {
  track.mockClear();
  const sent = [];
  const service = createDownloadService({
    app: { getPath: () => 'C:/downloads' },
    secureSessions: { owner: () => null, partitionOf: () => 'persist:main', fromPartition: () => ({ downloadURL: vi.fn() }), sessions: new Set() },
    broadcast: (channel, data) => sent.push({ channel, data }),
    ipcMain: { handle: () => {} },
    webContents: { getAllWebContents: () => [] },
    prefs: () => ({ folder: null, ask: false, resume: true }),
    parallelDownloads: () => parallel,
  });
  const handlers = {};
  const item = {
    getFilename: () => 'big.bin', getURL: () => 'https://example.test/big.bin', getTotalBytes: () => 50e6, getReceivedBytes: () => 5e6,
    getETag: () => '"e"', getLastModifiedTime: () => 'Mon, 01 Dec 2026 00:00:00 GMT', setSavePath: vi.fn(), isPaused: () => false,
    on: (name, fn) => { handlers[name] = fn; }, once: (name, fn) => { handlers[name] = fn; },
  };
  const session = { on: (_name, fn) => { session._will = fn; } };
  service.wireDownloadsOnSession(session, 'test');
  session._will({}, item, null);
  handlers.updated(null, 'progressing');
}

describe('parallel downloading and carrying on after a restart', () => {
  it('a download is kept for a restart when this launch does not download in parallel', () => {
    startDownload(false);
    expect(track).toHaveBeenCalledTimes(1);
  });

  it('is not kept while this launch downloads in parallel, even with the setting on', () => {
    startDownload(true);
    expect(track).not.toHaveBeenCalled();
  });

  it('main.js turns parallel downloading on only when the profile does not carry downloads on', () => {
    expect(MAIN).toMatch(/const _parallelDownloads = !require\('\.\/main\/download-prefs'\)\.createDownloadPrefs\(\{[^\n]*_profile\.dir, 'download-prefs\.json'\)[^\n]*\.get\(\)\.resume;/);
    expect(MAIN).toContain("(_parallelDownloads ? ',ParallelDownloading' : '')");
    expect(MAIN).toContain('parallelDownloads: () => _parallelDownloads');
    // After the profile is chosen, so it reads that profile's own settings.
    expect(MAIN.indexOf('const _parallelDownloads')).toBeGreaterThan(MAIN.indexOf("require('./main/profiles').selectProfile("));
  });
});
