import os
import numpy as np
from PIL import Image

SIZE = 1024
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'noise')

def lattice(rng, n):
        ang = rng.uniform(0.0, 2.0 * np.pi, (n, n))
        return np.cos(ang), np.sin(ang)

def perlin(rng, n):
        gx, gy = lattice(rng, n)
        u = np.linspace(0.0, n, SIZE, endpoint=False)
        i0 = np.floor(u).astype(int) % n
        i1 = (i0 + 1) % n
        f = u - np.floor(u)
        w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0)
        fc, fr = f[None, :], f[:, None]
        wc, wr = w[None, :], w[:, None]
        n00 = gx[np.ix_(i0, i0)] * fc + gy[np.ix_(i0, i0)] * fr
        n10 = gx[np.ix_(i0, i1)] * (fc - 1.0) + gy[np.ix_(i0, i1)] * fr
        n01 = gx[np.ix_(i1, i0)] * fc + gy[np.ix_(i1, i0)] * (fr - 1.0)
        n11 = gx[np.ix_(i1, i1)] * (fc - 1.0) + gy[np.ix_(i1, i1)] * (fr - 1.0)
        nx0 = n00 + wc * (n10 - n00)
        nx1 = n01 + wc * (n11 - n01)
        return (nx0 + wr * (nx1 - nx0)) * np.sqrt(2.0)

def fbm(rng, base, octaves):
        total = np.zeros((SIZE, SIZE))
        norm = 0.0
        amp = 1.0
        for o in range(octaves):
                total += amp * perlin(rng, base << o)
                norm += amp
                amp *= 0.5
        return total / norm

def to8(v):
        return np.clip(127.5 + 127.5 * v, 0, 255).astype(np.uint8)

os.makedirs(OUT, exist_ok=True)
r = to8(fbm(np.random.default_rng(11), 4, 5))
g = to8(fbm(np.random.default_rng(23), 8, 5))
b = to8(fbm(np.random.default_rng(37), 16, 4))
a = to8(perlin(np.random.default_rng(53), 4))
Image.fromarray(np.stack([r, g, b, a], axis=-1), 'RGBA').save(os.path.join(OUT, 'fbm.png'))
print('fbm ok')
