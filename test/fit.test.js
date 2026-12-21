import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cropTo, fitInside, fitToLimit, parseLimit } from '../site/fit.js';

test('reads limits the way people write them', () => {
  assert.equal(parseLimit('200'), 200000);
  assert.equal(parseLimit('200 KB'), 200000);
  assert.equal(parseLimit('1,5mb'), 1500000);
  assert.equal(parseLimit('5000 b'), 5000);
  assert.throws(() => parseLimit('small'), /Write a size/);
  assert.throws(() => parseLimit('0'), /at least 1 KB/);
});

test('fits and crops without distortion', () => {
  assert.deepEqual(fitInside(4000, 3000, 800), { width: 800, height: 600 });
  assert.deepEqual(fitInside(100, 100, 800, 800), { width: 100, height: 100 });
  assert.deepEqual(fitInside(300, 200, 0, 0), { width: 300, height: 200 });
  assert.deepEqual(cropTo(400, 200, 100, 100), { x: 100, y: 0, width: 200, height: 200 });
  assert.deepEqual(cropTo(200, 400, 100, 100), { x: 0, y: 100, width: 200, height: 200 });
});

// A stand-in encoder whose size grows with area and quality.
const fake = async (w, h, q) => ({ size: Math.round(w * h * (0.05 + q * q * 0.6)) });

test('always lands under the limit and uses most of it', async () => {
  for (const limit of [20000, 100000, 200000, 1000000]) {
    const r = await fitToLimit(fake, { width: 4000, height: 3000, limit });
    assert.ok(r.blob.size <= limit);
    assert.ok(r.blob.size > limit * 0.6, `${r.blob.size} wastes ${limit}`);
    assert.ok(Math.abs(r.width / r.height - 4 / 3) < 0.02);
  }
});

test('keeps full size and top quality when it already fits', async () => {
  const r = await fitToLimit(fake, { width: 300, height: 200, limit: 200000 });
  assert.deepEqual([r.width, r.height, r.quality], [300, 200, 0.95]);
});

test('exact pixel sizes are never changed', async () => {
  const r = await fitToLimit(fake, { width: 413, height: 531, limit: 30000, fixedSize: true });
  assert.deepEqual([r.width, r.height], [413, 531]);
  await assert.rejects(() => fitToLimit(fake, { width: 4000, height: 4000, limit: 5000, fixedSize: true }), /cannot fit/);
});
