"""Genera los íconos PNG (onda de voz amarilla sobre petróleo) sin dependencias."""
import struct, zlib, pathlib

def png(size):
    # Cinco barras redondeadas dentro de la zona segura de los íconos adaptables.
    bars = ((0.28, 0.08), (0.39, 0.17), (0.50, 0.26), (0.61, 0.13), (0.72, 0.06))
    def px(x, y):
        u, v = (x + 0.5) / size, (y + 0.5) / size
        for cx, half in bars:
            if ((u - cx) ** 2 + max(0, abs(v - 0.5) - half) ** 2) ** 0.5 < 0.038:
                return (255, 231, 132)
        return (12, 90, 97)
    raw = b''.join(b'\x00' + bytes(c for x in range(size) for c in px(x, y)) for y in range(size))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')

for size in (192, 512):
    pathlib.Path(__file__).resolve().parent.parent.joinpath('public', f'icon-{size}.png').write_bytes(png(size))
