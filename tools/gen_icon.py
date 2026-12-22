# -*- coding: utf-8 -*-
"""Generate a 512x512 PNG icon with pure stdlib (zlib + struct)."""
import zlib, struct, os

S = 1024          # supersampled canvas
OUT = 512

bg   = (27, 42, 74, 255)
doc  = (245, 248, 252, 255)
line = (150, 170, 198, 255)
beam = (0, 229, 192, 255)
glow = (0, 229, 192, 70)

# rows of RGBA pixels as bytearray
px = [bytearray([0, 0, 0, 0] * S) for _ in range(S)]


def blend(i, x, r, g, b, a):
    """alpha-blend one pixel (a = 0..255)"""
    if a <= 0:
        return
    o = x * 4
    row = px[i]
    if a >= 255:
        row[o] = r; row[o + 1] = g; row[o + 2] = b; row[o + 3] = 255
        return
    ia = 255 - a
    da = row[o + 3]
    na = a + da * ia // 255
    if na == 0:
        return
    row[o]     = (r * a + row[o]     * da * ia // 255) // na
    row[o + 1] = (g * a + row[o + 1] * da * ia // 255) // na
    row[o + 2] = (b * a + row[o + 2] * da * ia // 255) // na
    row[o + 3] = na


def rrect(x0, y0, x1, y1, rad, color):
    """filled rounded rectangle, antialiased edge via 1px feather"""
    r, g, b, a = color
    rad = min(rad, (x1 - x0) // 2, (y1 - y0) // 2)
    for y in range(max(0, y0 - 1), min(S, y1 + 1)):
        cy = y + 0.5
        if cy < y0 + rad:
            dy = y0 + rad - cy
        elif cy > y1 - rad:
            dy = cy - (y1 - rad)
        else:
            dy = 0.0
        for x in range(max(0, x0 - 1), min(S, x1 + 1)):
            cx = x + 0.5
            if cx < x0 + rad:
                dx = x0 + rad - cx
            elif cx > x1 - rad:
                dx = cx - (x1 - rad)
            else:
                dx = 0.0
            if dx == 0.0 and dy == 0.0:
                blend(y, x, r, g, b, a)
                continue
            d = (dx * dx + dy * dy) ** 0.5
            cov = rad - d + 0.5
            if cov <= 0:
                continue
            blend(y, x, r, g, b, int(a * min(1.0, cov)))


# background, document, text lines, scan beam
rrect(24, 24, S - 24, S - 24, 200, bg)
rrect(300, 212, 724, 812, 40, doc)
rrect(352, 288, 672, 320, 14, line)
rrect(352, 372, 672, 404, 14, line)
rrect(352, 456, 588, 488, 14, line)
rrect(260, 540, 764, 660, 60, glow)
rrect(280, 574, 744, 620, 23, beam)
rrect(352, 690, 672, 722, 14, line)
rrect(352, 756, 540, 788, 14, line)

# box-downsample 2x2 -> 512
out_rows = []
for y in range(OUT):
    row = bytearray()
    r0, r1 = px[2 * y], px[2 * y + 1]
    for x in range(OUT):
        o0, o1 = 8 * x, 8 * x + 4
        a = (r0[o0 + 3] + r0[o1 + 3] + r1[o0 + 3] + r1[o1 + 3])
        if a == 0:
            row += b"\x00\x00\x00\x00"
            continue
        def avg(off):
            return (r0[o0 + off] + r0[o1 + off] + r1[o0 + off] + r1[o1 + off]) // 4
        row += bytes((avg(0), avg(1), avg(2), avg(3)))
    out_rows.append(bytes(row))

# encode PNG (RGBA8, filter 0)
raw = b"".join(b"\x00" + r for r in out_rows)


def chunk(tag, data):
    c = tag + data
    return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)


png = (b"\x89PNG\r\n\x1a\n"
       + chunk(b"IHDR", struct.pack(">IIBBBBB", OUT, OUT, 8, 6, 0, 0, 0))
       + chunk(b"IDAT", zlib.compress(raw, 9))
       + chunk(b"IEND", b""))

dst = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icon.png")
open(dst, "wb").write(png)
print("wrote", dst, len(png), "bytes")
