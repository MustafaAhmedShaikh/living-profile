// Turns finished SVG into pixels, for the still pictures and for building scenes out of cells.
import sharp from 'sharp';
sharp.cache(false); // otherwise Windows keeps files locked
/** The still renderer cannot read WebP inside an SVG, so it gets PNG copies. Browsers draw the originals. */
const copies = new Map();
export async function drawable(s) {
  for (const u of new Set(s.match(/data:image\/webp;base64,[^"]+/g))) { if (!copies.has(u)) copies.set(u, sharp(Buffer.from(u.split(',')[1], 'base64')).png({ compressionLevel: 1 }).toBuffer().then(b => 'data:image/png;base64,' + b.toString('base64'))); s = s.replaceAll(u, await copies.get(u)); }
  return Buffer.from(s.replaceAll('stroke-dasharray="100 100"', '')); // it also ignores pathLength, which would show dashes
}
/** RGBA pixels of an SVG, squashed to w x h. */
export const pixels = async (svg, w, h) => sharp(await drawable(svg), { unlimited: true }).resize(w, h, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
export const png = async (svg, file) => sharp(await drawable(svg), { unlimited: true }).png({ compressionLevel: 4 }).toFile(file);
