// Generates PWA PNG icons with zero dependencies (Node's zlib does the deflate).
// Draws a neon dumbbell on a dark radial-glow background.
import zlib from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(__dirname, '..', 'public')
mkdirSync(OUT, { recursive: true })

// ── CRC32 ────────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  // 10,11,12 = 0 (deflate, filter, no interlace)
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

// ── Drawing ───────────────────────────────────────────────────────────────────
function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

function draw(size) {
  const buf = Buffer.alloc(size * size * 4)
  const cx = size / 2
  const cy = size / 2
  const set = (x, y, r, g, b, a = 255) => {
    const i = (y * size + x) * 4
    buf[i] = r
    buf[i + 1] = g
    buf[i + 2] = b
    buf[i + 3] = a
  }

  // Background: dark base + radial purple glow
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - cx, y - cy) / (size * 0.62)
      const glow = Math.max(0, 1 - d)
      const r = lerp(10, 60, glow * glow)
      const g = lerp(14, 40, glow * glow)
      const b = lerp(26, 110, glow * glow)
      set(x, y, r, g, b)
    }
  }

  // Dumbbell, accent neon. Rectangles in normalized coords.
  const rects = [
    [0.30, 0.455, 0.70, 0.545], // handle
    [0.235, 0.37, 0.305, 0.63], // inner plate L
    [0.695, 0.37, 0.765, 0.63], // inner plate R
    [0.16, 0.31, 0.235, 0.69], // outer plate L
    [0.765, 0.31, 0.84, 0.69], // outer plate R
  ]
  const inRect = (x, y) =>
    rects.some(([x0, y0, x1, y1]) => x >= x0 * size && x <= x1 * size && y >= y0 * size && y <= y1 * size)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inRect(x, y)) {
        // vertical gradient on the dumbbell: teal → purple
        const t = (y / size - 0.3) / 0.4
        const r = lerp(0, 124, Math.min(1, Math.max(0, t)))
        const g = lerp(229, 92, Math.min(1, Math.max(0, t)))
        const b = lerp(207, 255, Math.min(1, Math.max(0, t)))
        set(x, y, r, g, b)
      }
    }
  }
  return buf
}

const targets = [
  ['pwa-192x192.png', 192],
  ['pwa-512x512.png', 512],
  ['maskable-512.png', 512],
  ['apple-touch-icon-180.png', 180],
]
for (const [name, size] of targets) {
  writeFileSync(resolve(OUT, name), encodePng(size, size, draw(size)))
  console.log('wrote', name, `${size}x${size}`)
}
