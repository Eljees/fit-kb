// The search that makes a picture fit a byte limit. No DOM here, so it can be tested in Node.

/** Reads "200", "200 KB", "1.5mb" into bytes. Plain numbers are KB. Forms count 1 KB as 1000 or 1024; we use 1000 to be safe. */
export function parseLimit(text) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(b|kb|k|mb|m)?\s*$/i.exec(String(text));
  if (!m) throw new Error('Write a size such as 200 KB or 1.5 MB');
  const unit = (m[2] || 'kb').toLowerCase();
  const n = Number(m[1].replace(',', '.')) * (unit === 'b' ? 1 : unit.startsWith('k') ? 1000 : 1e6);
  if (n < 1000) throw new Error('The limit must be at least 1 KB');
  return Math.floor(n);
}

/** Largest size inside maxW x maxH with the same shape. Never enlarges. */
export function fitInside(w, h, maxW = Infinity, maxH = Infinity) {
  const s = Math.min(1, (maxW || Infinity) / w, (maxH || Infinity) / h);
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) };
}

/** Centre crop of a w x h picture to an exact shape. */
export function cropTo(w, h, outW, outH) {
  const want = outW / outH;
  const cw = Math.min(w, h * want);
  const ch = cw / want;
  return { x: (w - cw) / 2, y: (h - ch) / 2, width: cw, height: ch };
}

/**
 * Finds the best-looking encode under `limit` bytes: the highest quality at the largest size,
 * and only shrinks the picture when quality would drop below `minQuality`.
 * @param {(width: number, height: number, quality: number) => Promise<{ size: number }>} encode
 * @param {{ width: number, height: number, limit: number, minQuality?: number, fixedSize?: boolean }} o
 */
export async function fitToLimit(encode, { width, height, limit, minQuality = 0.55, fixedSize = false }) {
  let scale = 1;
  for (let round = 0; round < 24; round++) {
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const floor = fixedSize ? 0.05 : minQuality;
    const top = await encode(w, h, 0.95);
    if (top.size <= limit) return { blob: top, width: w, height: h, quality: 0.95 };
    const low = await encode(w, h, floor);
    if (low.size <= limit) {
      let best = { blob: low, width: w, height: h, quality: floor };
      let lo = floor;
      let hi = 0.95;
      for (let i = 0; i < 7; i++) {
        const q = (lo + hi) / 2;
        const b = await encode(w, h, q);
        if (b.size <= limit) {
          best = { blob: b, width: w, height: h, quality: q };
          lo = q;
        } else hi = q;
      }
      return best;
    }
    if (fixedSize) throw new Error(`${w}x${h} cannot fit in ${Math.round(limit / 1000)} KB. Raise the limit or lower the pixel size.`);
    if (w <= 16 || h <= 16) break;
    // Bytes grow roughly with area, so jump close to the answer.
    scale *= Math.min(0.9, Math.max(0.4, Math.sqrt(limit / low.size)));
  }
  throw new Error('This picture cannot be made that small');
}
