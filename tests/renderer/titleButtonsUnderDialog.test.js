// @vitest-environment jsdom
//
// The window's own minimize, maximize and X keep working while a question covers the whole window
// (js/vex-dialog.js). They were dead: the backdrop took the click (found 2026-12-22).
import { describe, it, expect, beforeEach, vi } from 'vitest';

let pressed, layers;
const full = { left: 0, top: 0, right: 1024, bottom: 768 };
const rect = (el, r) => { el.getBoundingClientRect = () => r; };
const press = (el, init = {}) => { for (const type of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 1000, clientY: 10, ...init })); };

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = '<div id="window-controls"><button id="btn-minimize" class="win-btn"></button><button id="btn-close" class="win-btn"><svg></svg></button></div>';
  pressed = [];
  for (const b of document.querySelectorAll('.win-btn')) b.addEventListener('click', () => pressed.push(b.id));
  document.elementsFromPoint = () => layers;
  if (!window.vexConfirm) await import('../../src/renderer/js/vex-dialog.js');
});

describe('a question that covers the window', () => {
  it('lets the click through to the X under it, and stays open', async () => {
    const answer = vi.fn();
    window.vexConfirm('Close this tab?').then(answer);
    const overlay = document.querySelector('.vex-dialog-overlay');
    rect(overlay, full);
    layers = [overlay, document.querySelector('#btn-close svg'), document.getElementById('btn-close')];
    press(overlay);
    await Promise.resolve();
    expect(pressed).toEqual(['btn-close']);
    expect(overlay.isConnected).toBe(true);
    expect(answer).not.toHaveBeenCalled();
    overlay._vexCancel();
  });

  it('still closes on a click anywhere else on the backdrop', async () => {
    const asked = window.vexConfirm('Close this tab?');
    const overlay = document.querySelector('.vex-dialog-overlay');
    rect(overlay, full);
    layers = [overlay, document.body];
    press(overlay);
    expect(await asked).toBe(false);
    expect(pressed).toEqual([]);
  });

  it('a right click is not a press of the X', () => {
    window.vexConfirm('Close this tab?');
    const overlay = document.querySelector('.vex-dialog-overlay');
    rect(overlay, full);
    layers = [overlay, document.getElementById('btn-close')];
    press(overlay, { button: 2 });
    expect(pressed).toEqual([]);
  });
});

it('a small thing lying over the title buttons keeps its own clicks', () => {
  const toast = document.createElement('div');
  document.body.appendChild(toast);
  rect(toast, { left: 700, top: 0, right: 1024, bottom: 60 });
  layers = [toast, document.getElementById('btn-close')];
  const own = vi.fn();
  toast.addEventListener('click', own);
  press(toast);
  expect(own).toHaveBeenCalledTimes(1);
  expect(pressed).toEqual([]);
});
