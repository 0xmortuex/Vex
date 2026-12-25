// Copying a picture (src/main/clipboard-image.js): one PNG item with the picture's own bytes, and a clipboard that refuses is an error.
import { describe, it, expect } from 'vitest';

const { writeImage } = require('../../src/main/clipboard-image.js');

const bytes = [0x89, 0x50, 0x4e, 0x47, 1, 2, 3];
const image = { toPNG: () => Buffer.from(bytes) };
class ClipboardItem { constructor(data) { this.data = data; } }

describe('writeImage', () => {
  it('writes one PNG item holding exactly the bytes of the picture', async () => {
    const written = [];
    await writeImage({ clipboard: { write: async (items) => { written.push(items); } }, ClipboardItem }, image);
    expect(written).toHaveLength(1);
    expect(written[0]).toHaveLength(1);
    const { data } = written[0][0];
    expect(Object.keys(data)).toEqual(['image/png']);
    expect(data['image/png'].type).toBe('image/png');
    expect([...new Uint8Array(await data['image/png'].arrayBuffer())]).toEqual(bytes);
  });

  it('fails when the clipboard refuses, so nothing says "copied"', async () => {
    const clipboard = { write: () => Promise.reject(new Error('clipboard is busy')) };
    await expect(writeImage({ clipboard, ClipboardItem }, image)).rejects.toThrow('clipboard is busy');
  });
});
