// 이미 압축된 PNG를 묶기만 하면 되므로, 라이브러리 없이 무압축 ZIP을 만듭니다.
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
export function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** files: [{ name, data: Uint8Array }] → ZIP Uint8Array */
export function makeZip(files, date = new Date()) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((Math.max(1980, date.getFullYear()) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of files) {
    const label = new TextEncoder().encode(name);
    const crc = crc32(data);
    const head = (signature, central) => {
      const v = new DataView(new ArrayBuffer(central ? 46 : 30));
      let p = 0;
      const u16 = (n) => { v.setUint16(p, n, true); p += 2; };
      const u32 = (n) => { v.setUint32(p, n, true); p += 4; };
      u32(signature);
      if (central) u16(20);
      u16(20); u16(0x0800); u16(0); u16(time); u16(day);
      u32(crc); u32(data.length); u32(data.length); u16(label.length); u16(0);
      if (central) { u16(0); u16(0); u16(0); u32(0); u32(offset); }
      return new Uint8Array(v.buffer);
    };
    centrals.push(head(0x02014b50, true), label);
    const local = head(0x04034b50, false);
    locals.push(local, label, data);
    offset += local.length + label.length + data.length;
  }
  const size = centrals.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return concat([...locals, ...centrals, new Uint8Array(end.buffer)]);
}

export function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
