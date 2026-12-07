"""Genera los íconos PNG de la app y de la pestaña sin dependencias."""
import struct
import zlib
from pathlib import Path


def blend(start, end, amount):
    return tuple(round(a + (b - a) * amount) for a, b in zip(start, end))


def rounded_box(x, y, left, top, right, bottom, radius):
    dx = x - min(max(x, left + radius), right - radius)
    dy = y - min(max(y, top + radius), bottom - radius)
    return dx * dx + dy * dy <= radius * radius


def bubble(x, y):
    if rounded_box(x, y, 21, 26, 79, 69, 13):
        return True
    # El rabito nace del borde inferior y se afina hacia la izquierda.
    return 29 <= x <= 45 and 63 <= y <= 76 and y <= 76 - (x - 29) * 0.81


def voice(x, y):
    bars = ((34, 4), (42, 8), (50, 12), (58, 8), (66, 4))
    for center, half_length in bars:
        dx = x - center
        dy = max(0, abs(y - 47.5) - half_length)
        if dx * dx + dy * dy <= 2.4 ** 2:
            return True
    return False


def pixel(x, y, favicon):
    if favicon and not rounded_box(x, y, 0, 0, 100, 100, 21):
        return (0, 0, 0, 0)

    gradient = min(1, (x * 0.42 + y * 0.58) / 100)
    color = blend((23, 112, 118), (7, 59, 67), gradient)
    if favicon:
        x = 50 + (x - 50) / 1.22
        y = 50 + (y - 50) / 1.22

    if bubble(x, y):
        if voice(x, y):
            color = (12, 76, 82)
        else:
            color = blend((255, 240, 164), (255, 215, 103), max(0, min(1, (y - 26) / 50)))
    elif bubble(x, y - 3):
        color = blend(color, (4, 39, 46), 0.38)

    return (*color, 255) if favicon else color


def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))


def png(size, favicon=False):
    # Promediar subpíxeles evita bordes dentados en la burbuja y las barras.
    grid = 4 if favicon else 2
    offsets = [(i + 0.5) / grid for i in range(grid)]
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            samples = [pixel((x + dx) * 100 / size, (y + dy) * 100 / size, favicon)
                       for dy in offsets for dx in offsets]
            if favicon:
                visible = [sample[:3] for sample in samples if sample[3]]
                color = [round(sum(values) / len(visible)) for values in zip(*visible)] if visible else [0, 0, 0]
                raw.extend((*color, round(255 * len(visible) / len(samples))))
            else:
                raw.extend(round(sum(values) / len(values)) for values in zip(*samples))

    header = struct.pack('>IIBBBBB', size, size, 8, 6 if favicon else 2, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


if __name__ == '__main__':
    public = Path(__file__).resolve().parents[1] / 'public'
    for size in (32, 192, 512):
        (public / f'icon-{size}.png').write_bytes(png(size, favicon=size == 32))
    (public / 'apple-touch-icon.png').write_bytes(png(180))
