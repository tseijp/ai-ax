import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt

SIZE = 512
SS = 2
N = SIZE * SS
SPREAD = 32.0
BOX = 0.72
SOLO = 0.56
GAP = 1.04
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sdf')
PIECES = {
        'FU': (['歩', '兵'], ['と']),
        'KY': (['香', '車'], ['成', '香']),
        'KE': (['桂', '馬'], ['成', '桂']),
        'GI': (['銀', '将'], ['成', '銀']),
        'KI': (['金', '将'], []),
        'KA': (['角', '行'], ['馬']),
        'HI': (['飛', '車'], ['龍']),
        'OU': (['王', '将'], []),
        'GYOKU': (['玉', '将'], []),
}

def font_at(size):
        yuji = os.path.join(os.path.dirname(__file__), 'YujiSyuku-Regular.ttf')
        if os.path.exists(yuji):
                return ImageFont.truetype(yuji, size)
        return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', size, index=2)

def render(chars, size, cx, cy):
        img = Image.new('L', (N, N), 0)
        draw = ImageDraw.Draw(img)
        font = font_at(size)
        gap = size * GAP
        top = cy - gap * (len(chars) - 1) / 2
        for k, ch in enumerate(chars):
                draw.text((cx, top + gap * k), ch, fill=255, font=font, anchor='mm')
        return np.asarray(img)

def bounds(a):
        m = a > 127
        xs = np.nonzero(m.any(axis=0))[0]
        ys = np.nonzero(m.any(axis=1))[0]
        return (xs[0] + xs[-1]) / 2, (ys[0] + ys[-1]) / 2, ys[-1] - ys[0] + 1

def draw_column(chars, cx):
        want = BOX * N * (SOLO if len(chars) == 1 else 1)
        size = round(want / (1 + GAP * (len(chars) - 1)))
        size = round(size * want / bounds(render(chars, size, cx, N / 2))[2])
        mx, my, _ = bounds(render(chars, size, cx, N / 2))
        return render(chars, size, 2 * cx - mx, N - my)

def encode(a):
        mask = a > 127
        d_in = distance_transform_edt(mask)
        d_out = distance_transform_edt(~mask)
        sd = (d_in - d_out) / SS
        sd = sd.reshape(SIZE, SS, SIZE, SS).mean(axis=(1, 3))
        return np.clip(128.0 + sd * (127.0 / SPREAD), 0, 255).astype(np.uint8)

os.makedirs(OUT, exist_ok=True)
for name, (front, back) in PIECES.items():
        img = np.zeros((N, N), np.uint8)
        for chars, cx in ((front, N / 4), (back, N * 3 / 4)):
                if chars:
                        img = np.maximum(img, draw_column(chars, cx))
        Image.fromarray(encode(img)).save(os.path.join(OUT, name + '.png'))
        print(name, 'ok')
