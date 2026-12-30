// The smallest .mp4 that plays everywhere: one track of H.264 pictures at a steady rate, one of AAC sound, the table of contents before the data.
const u8 = (...v) => Buffer.from(v),
  u16 = (v) => u8((v >> 8) & 255, v & 255),
  u32 = (v) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(v >>> 0);
    return b;
  },
  zero = (n) => Buffer.alloc(n),
  box = (name, ...parts) => {
    const d = Buffer.concat(parts.flat());
    return Buffer.concat([u32(d.length + 8), Buffer.from(name, 'latin1'), d]);
  },
  full = (name, version, flags, ...parts) => box(name, u8(version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255), ...parts),
  turn = Buffer.concat([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32)), // not turned, not scaled
  PRIME = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9 },
  CURVE = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 },
  MATRIX = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };

// video: [{ avcC, colour, sizes: [[bytes, key], …], data }, …], one after the other      sound: { head, out: [[bytes], …], samples } at 48000, or null
export function mp4({ video, sound, rate, width, height }) {
  const UNIT = 60000,
    pictures = video.flatMap((v) => v.sizes),
    long = (pictures.length * UNIT) / rate,
    // the encoder of Windows gives the first sound at once (measured against the .wav), so nothing at the beginning is left out
    lead = 0;
  // The first picture of every shot is a key picture. All of them come out of the same encoder with the same settings, but if one had other parameters it gets its own entry.
  const kinds = [];
  for (const v of video) {
    const k = JSON.stringify(v.avcC);
    if (!kinds.includes(k)) kinds.push(k);
  }
  const entry = (k) => {
    const v = video.find((q) => JSON.stringify(q.avcC) === k),
      c = v.colour || {};
    return box(
      'avc1',
      zero(6),
      u16(1),
      zero(16),
      u16(width),
      u16(height),
      u32(0x480000),
      u32(0x480000),
      zero(4),
      u16(1),
      zero(32),
      u16(24),
      u16(0xffff),
      box('avcC', Buffer.from(v.avcC)),
      box(
        'colr',
        Buffer.from('nclx'),
        u16(PRIME[c.primaries] ?? 1),
        u16(CURVE[c.transfer] ?? 1),
        u16(MATRIX[c.matrix] ?? 1),
        u8(c.fullRange ? 0x80 : 0),
      ),
      box('pasp', u32(1), u32(1)),
    );
  };
  // the data: one chunk of pictures per second, then the sound of that second
  const chunksV = [],
    chunksA = [],
    data = [];
  let size = 0;
  const lists = video.map((v) => {
    let at = 0;
    return v.sizes.map(([n, key]) => ({ d: v.data.subarray(at, (at += n)), key, kind: kinds.indexOf(JSON.stringify(v.avcC)) + 1 }));
  });
  const row = lists.flat(),
    add = (bufs) => {
      const at = size;
      for (const b of bufs) (data.push(b), (size += b.length));
      return at;
    };
  let a = 0;
  for (let p = 0; p < row.length;) {
    let e = p;
    while (e < row.length && e - p < rate && row[e].kind === row[p].kind) e++;
    chunksV.push({ at: add(row.slice(p, e).map((r) => r.d)), n: e - p, kind: row[p].kind });
    p = e;
    if (sound) {
      const end = p >= row.length ? sound.out.length : Math.min(sound.out.length, Math.ceil(((p / rate) * 48000) / 1024));
      if (end > a) chunksA.push({ at: add(sound.out.slice(a, end).map((q) => Buffer.from(q))), n: end - a, kind: 1 });
      a = Math.max(a, end);
    }
  }
  const stsc = (list) => {
      const r = [];
      list.forEach((c, k) => (!k || c.n !== list[k - 1].n || c.kind !== list[k - 1].kind) && r.push(u32(k + 1), u32(c.n), u32(c.kind)));
      return full('stsc', 0, 0, u32(r.length / 3), ...r);
    },
    table = (entries, stts, sizes, chunks, base, more = []) =>
      box(
        'stbl',
        full('stsd', 0, 0, u32(entries.length), ...entries),
        full('stts', 0, 0, u32(1), u32(stts[0]), u32(stts[1])),
        ...more,
        stsc(chunks),
        full('stsz', 0, 0, u32(0), u32(sizes.length), ...sizes.map(u32)),
        full('stco', 0, 0, u32(chunks.length), ...chunks.map((c) => u32(base + c.at))),
      ),
    track = (id, w, h, volume, dur, edit, unit, mediaDur, kind, name, head, stbl) =>
      box(
        'trak',
        full(
          'tkhd',
          0,
          3,
          u32(0),
          u32(0),
          u32(id),
          u32(0),
          u32(dur),
          zero(8),
          u16(0),
          u16(0),
          u16(volume),
          u16(0),
          turn,
          u32(w * 65536),
          u32(h * 65536),
        ),
        box('edts', full('elst', 0, 0, u32(1), u32(dur), u32(edit), u32(0x10000))),
        box(
          'mdia',
          full('mdhd', 0, 0, u32(0), u32(0), u32(unit), u32(mediaDur), u16(0x55c4), u16(0)),
          full('hdlr', 0, 0, u32(0), Buffer.from(kind), zero(12), Buffer.from(name + '\0')),
          box('minf', head, box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl),
        ),
      );
  const moov = (base) => {
    const keys = row.flatMap((r, k) => (r.key ? [k + 1] : [])),
      v = track(
        1,
        width,
        height,
        0,
        long,
        0,
        UNIT,
        long,
        'vide',
        'pictures',
        full('vmhd', 0, 1, zero(8)),
        table(
          kinds.map(entry),
          [row.length, UNIT / rate],
          row.map((r) => r.d.length),
          chunksV,
          base,
          [full('stss', 0, 0, u32(keys.length), ...keys.map(u32))],
        ),
      ),
      parts = [full('mvhd', 0, 0, u32(0), u32(0), u32(UNIT), u32(long), u32(0x10000), u16(0x100), zero(10), turn, zero(24), u32(3)), v];
    if (sound) {
      const asc = Buffer.from(sound.head),
        desc = (tag, ...d) => ((d = Buffer.concat(d)), Buffer.concat([u8(tag, 0x80, 0x80, 0x80, d.length), d])),
        esds = full('esds', 0, 0, desc(3, u16(2), u8(0), desc(4, u8(0x40, 0x15, 0, 0, 0), u32(256000), u32(192000), desc(5, asc)), desc(6, u8(2)))),
        mp4a = box('mp4a', zero(6), u16(1), zero(8), u16(2), u16(16), zero(4), u32(48000 * 65536), esds);
      parts.push(
        track(
          2,
          0,
          0,
          0x100,
          Math.min(long, Math.round((sound.samples / 48000) * UNIT)),
          lead,
          48000,
          sound.out.length * 1024,
          'soun',
          'sound',
          full('smhd', 0, 0, zero(4)),
          table(
            [mp4a],
            [sound.out.length, 1024],
            sound.out.map((q) => q.length),
            chunksA,
            base,
          ),
        ),
      );
    }
    return box('moov', ...parts);
  };
  const ftyp = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41')),
    base = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(base), u32(size + 8), Buffer.from('mdat'), ...data]);
}
