"use strict";

const Kecilkan = (() => {
  function fit(width, height, maxEdge) {
    if (![width, height, maxEdge].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError("Invalid image dimensions");
    }
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
  }

  // Prefer the largest dimensions. If low quality still misses the cap,
  // shrink the image and try again. Return only encodings actually measured.
  async function encodeWithin({width, height, maxEdge, limit, quality, lossless}, encode) {
    let [w, h] = fit(width, height, maxEdge);
    let smallest;
    for (let attempt = 0; attempt < 9; attempt++) {
      const measure = async q => {
        const blob = await encode(w, h, q);
        const result = {blob, width: w, height: h, quality: q};
        if (!smallest || blob.size < smallest.blob.size) smallest = result;
        return result;
      };
      let candidate = await measure(quality);
      if (!limit || candidate.blob.size <= limit) return candidate;
      if (!lossless && quality > 0.4) {
        let low = 0.4;
        let high = quality;
        candidate = await measure(low);
        if (candidate.blob.size <= limit) {
          for (let i = 0; i < 6; i++) {
            const mid = (low + high) / 2;
            const trial = await measure(mid);
            if (trial.blob.size <= limit) {
              low = mid;
              candidate = trial;
            } else high = mid;
          }
          return candidate;
        }
      }
      const edge = Math.max(w, h);
      if (edge === 1) break;
      const factor = Math.min(0.9, Math.sqrt(limit / candidate.blob.size) * 0.92);
      [w, h] = fit(width, height, Math.max(1, Math.floor(edge * factor)));
    }
    return smallest;
  }

  function filename(input, ext, used) {
    const base = input.replace(/\.[^.]*$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
      .replace(/^[. ]+|[. ]+$/g, "").slice(0, 100) || "image";
    let i = 1;
    let name;
    do {
      name = base + "-small" + (i === 1 ? "" : "-" + i) + "." + ext;
      i++;
    } while (used.has(name.toLowerCase()));
    used.add(name.toLowerCase());
    return name;
  }

  // Store already-compressed image files verbatim in a standard ZIP32 archive.
  const crcTable = Array.from({length: 256}, (_, n) => {
    for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
    return n;
  });
  function crc32(data) {
    let value = -1;
    for (const byte of data) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255];
    return (value ^ -1) >>> 0;
  }

  async function zip(entries) {
    const files = [], directory = [];
    let offset = 0, length = 0;
    if (!entries.length || entries.length > 65535) throw Error("Invalid ZIP entry count");
    for (const {name, blob} of entries) {
      const path = new TextEncoder().encode(name);
      if (path.length > 65535 || offset + blob.size + path.length + 30 > 0xffffffff) {
        throw Error("ZIP size limit exceeded");
      }
      const checksum = crc32(new Uint8Array(await blob.arrayBuffer()));
      function header(central) {
        const data = new DataView(new ArrayBuffer(central ? 46 : 30));
        const shift = central ? 2 : 0;
        data.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
        if (central) {
          data.setUint16(4, 20, true);
          data.setUint32(42, offset, true);
        }
        data.setUint16(4 + shift, 20, true);
        data.setUint16(6 + shift, 0x800, true);
        data.setUint16(12 + shift, 33, true);
        data.setUint32(14 + shift, checksum, true);
        data.setUint32(18 + shift, blob.size, true);
        data.setUint32(22 + shift, blob.size, true);
        data.setUint16(26 + shift, path.length, true);
        return data;
      }
      files.push(header(false), path, blob);
      directory.push(header(true), path);
      offset += 30 + path.length + blob.size;
      length += 46 + path.length;
    }
    if (offset + length > 0xffffffff) throw Error("ZIP size limit exceeded");
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, length, true);
    end.setUint32(16, offset, true);
    return new Blob([...files, ...directory, end], {type: "application/zip"});
  }

  return {fit, encodeWithin, filename, zip};
})();
if (typeof module !== "undefined") module.exports = Kecilkan;
