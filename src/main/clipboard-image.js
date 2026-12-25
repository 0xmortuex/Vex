// Puts a picture (an Electron NativeImage) on the clipboard, as a PNG. Electron 44 removed clipboard.writeImage.
async function writeImage({ clipboard, ClipboardItem }, image) {
  const png = new Blob([new Uint8Array(image.toPNG())], { type: 'image/png' });
  await clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

module.exports = { writeImage };
