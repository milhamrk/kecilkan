const test = require("node:test");
const assert = require("node:assert/strict");
const {fit, encodeWithin, filename, zip} = require("./engine.js");
const opts = {width: 2000, height: 1500, maxEdge: 1000, quality: .93, limit: 500000};
const encode = async (w, h, q) => ({size: Math.ceil(w * h * q)});

test("fit keeps aspect ratio and never upscales", () => {
  assert.deepEqual(fit(400, 800, 200), [100, 200]);
  assert.deepEqual(fit(30, 40, 1000), [30, 40]);
  assert.deepEqual(fit(1, 800, 2), [1, 2]);
  assert.throws(() => fit(10, 10, 0));
});
test("quality search keeps original dimensions when possible", async () => {
  const result = await encodeWithin(opts, encode);
  assert.equal(result.width, 1000);
  assert.ok(result.blob.size <= opts.limit && result.blob.size >= 490000);
});
test("resizes when a low quality JPEG is still too large", async () => {
  const result = await encodeWithin({...opts, limit: 20000}, encode);
  assert.ok(result.width < 1000 && result.blob.size <= 20000);
});
test("PNG reduces dimensions without changing encoder quality", async () => {
  const result = await encodeWithin({...opts, lossless: true}, encode);
  assert.equal(result.quality, opts.quality);
  assert.ok(result.blob.size <= opts.limit);
});
test("impossible limits return a real result for the over-target warning", async () => {
  const result = await encodeWithin({...opts, limit: 1}, async () => ({size: 500}));
  assert.equal(result.blob.size, 500);
});
test("duplicate filenames and path separators are handled", () => {
  const used = new Set();
  assert.equal(filename("Foto.png", "jpg", used), "Foto-small.jpg");
  assert.equal(filename("foto.jpg", "jpg", used), "foto-small-2.jpg");
  assert.doesNotMatch(filename("../file.png", "jpg", used), /[\\/]/);
});
test("ZIP local header, checksum, file count and empty input", async () => {
  const file = {name: "pagi.jpg", blob: new Blob(["123456789"])};
  const archive = await zip([file, {...file, name: "sore.jpg"}]);
  const buf = Buffer.from(await archive.arrayBuffer());
  assert.equal(buf.readUInt32LE(0), 0x04034b50);
  assert.equal(buf.readUInt32LE(14), 0xcbf43926);
  assert.equal(buf.readUInt16LE(buf.length - 12), 2);
  await assert.rejects(zip([]));
});
