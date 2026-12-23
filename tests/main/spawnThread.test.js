// src/main/spawn-thread.js: a program started without holding the main process still.
import { describe, it, expect, vi } from 'vitest';
const { EventEmitter } = require('events');
const { spawnOnThread } = require('../../src/main/spawn-thread.js');

const until = (em, name) => new Promise((resolve) => em.once(name, resolve));

describe('a real program', () => {
  it('gives its pid, its output as text and its exit code', async () => {
    const child = spawnOnThread(process.execPath, ['-e', 'console.log("3|Gäme"); process.exitCode = 7'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    child.stdout.setEncoding('utf8');
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    expect(await until(child, 'exit')).toBe(7);
    expect(out.trim()).toBe('3|Gäme');
    expect(child.kill()).toBe(false);                 // already gone
  });

  it('has given all of a long output when it says the program ended', async () => {
    const child = spawnOnThread(process.execPath, ['-e', 'process.stdout.write("x".repeat(3e6))'], { stdio: ['ignore', 'pipe', 'ignore'] });
    let n = 0;
    child.stdout.on('data', (d) => { n += d.length; });
    expect(await until(child, 'exit')).toBe(0);
    expect(n).toBe(3e6);
  });

  it('kill ends it, also when asked before it has started', async () => {
    const child = spawnOnThread(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: ['ignore', 'pipe', 'ignore'] });
    expect(child.pid).toBe(undefined);
    child.kill();
    expect(await until(child, 'exit')).not.toBe(0);
  });

  it('a program that is not there is an error event, not a crash', async () => {
    const child = spawnOnThread('Z:/no/such/program.exe', [], {});
    expect((await until(child, 'error')).code).toBe('ENOENT');
  });
});

it('comes back at once however long Windows takes to start the program', () => {
  class SlowWorker extends EventEmitter { unref() {} }      // never answers
  const killPid = vi.fn();
  const child = spawnOnThread('slow.exe', [], {}, { WorkerImpl: SlowWorker, killPid });
  expect(child.pid).toBe(undefined);
  expect(child.kill()).toBe(false);
  expect(killPid).not.toHaveBeenCalled();
});

it('the game watcher, which Windows checks at every start, is started this way', () => {
  const main = require('fs').readFileSync(require('path').join(__dirname, '../../src/main.js'), 'utf8');
  const at = main.indexOf("require('./main/game-watch').createGameWatch({");
  expect(main.slice(at, at + 200)).toContain("spawn: require('./main/spawn-thread').spawnOnThread");
});
