"""Genera los íconos PNG (hoja rayada con tilde roja) sin dependencias."""
import struct, zlib, pathlib

def png(size):
    def px(x, y):
        u, v = x / size, y / size
        def seg(ax, ay, bx, by):
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)))
            return ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2) ** 0.5
        if not (0.2 < u < 0.8 and 0.16 < v < 0.84):
            return (36, 72, 184)
        if min(seg(0.34, 0.55, 0.46, 0.68), seg(0.46, 0.68, 0.70, 0.38)) < 0.045:
            return (179, 38, 30)
        if 0.285 < u < 0.297:
            return (214, 120, 112)
        if any(abs(v - r) < 0.008 for r in (0.31, 0.43, 0.55, 0.67)):
            return (213, 220, 234)
        return (255, 253, 247)
    raw = b''.join(b'\x00' + bytes(c for x in range(size) for c in px(x, y)) for y in range(size))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')

for size in (192, 512):
    pathlib.Path(__file__).resolve().parent.parent.joinpath('public', f'icon-{size}.png').write_bytes(png(size))
