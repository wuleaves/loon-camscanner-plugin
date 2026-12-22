# -*- coding: utf-8 -*-
"""Structural check for icon.png: header, IHDR, IDAT inflate size, corner alpha."""
import zlib, struct, sys, os

p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icon.png")
d = open(p, "rb").read()

assert d[:8] == b"\x89PNG\r\n\x1a\n", "bad signature"
pos, ihdr, idat = 8, None, b""
while pos < len(d):
    ln = struct.unpack(">I", d[pos:pos + 4])[0]
    tag = d[pos + 4:pos + 8]
    body = d[pos + 8:pos + 8 + ln]
    if tag == b"IHDR":
        ihdr = struct.unpack(">IIBBBBB", body)
    elif tag == b"IDAT":
        idat += body
    pos += 12 + ln

w, h, bd, ct, comp, filt, inter = ihdr
raw = zlib.decompress(idat)
expect = h * (1 + w * 4)
print("size      :", w, "x", h, "bitdepth", bd, "colortype", ct, "interlace", inter)
print("idat      :", len(idat), "raw", len(raw), "expect", expect)
assert (w, h) == (512, 512), "not 512x512"
assert ct == 6 and bd == 8, "not RGBA8"
assert inter == 0, "interlaced"
assert len(raw) == expect, "row size mismatch"
phys, parse = os.path.getsize(p), 0
print("file      :", phys, "bytes")


def px(x, y):
    o = y * (1 + w * 4) + 1 + x * 4
    return tuple(raw[o:o + 4])


for (x, y, name) in [(0, 0, "corner"), (8, 8, "edge"), (256, 256, "center-beam"),
                     (200, 130, "doc-top"), (256, 40, "bg-top"), (256, 490, "bg-bottom")]:
    print("%-10s (%3d,%3d) -> %s" % (name, x, y, px(x, y)))

opaque = sum(1 for i in range(0, len(raw), 4) if raw[i + 3] > 200)
print("opaque px :", opaque, "/", w * h)
print("OK")
