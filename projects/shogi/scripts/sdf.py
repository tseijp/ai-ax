import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt

SIZE = 512
SS = 2
N = SIZE * SS
SPREAD = 32.0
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

def draw_column(draw, chars, cx):
        if not chars:
                return
        size = 230 * SS if len(chars) == 1 else 172 * SS
        gap = size * 1.04
        top = 256 * SS - gap * (len(chars) - 1) / 2
        font = font_at(size)
        for k, ch in enumerate(chars):
                draw.text((cx, top + gap * k), ch, fill=255, font=font, anchor='mm')

def encode(img):
        mask = np.asarray(img) > 127
        d_in = distance_transform_edt(mask)
        d_out = distance_transform_edt(~mask)
        sd = (d_in - d_out) / SS
        sd = sd.reshape(SIZE, SS, SIZE, SS).mean(axis=(1, 3))
        return np.clip(128.0 + sd * (127.0 / SPREAD), 0, 255).astype(np.uint8)

os.makedirs(OUT, exist_ok=True)
for name, (front, back) in PIECES.items():
        img = Image.new('L', (N, N), 0)
        draw = ImageDraw.Draw(img)
        draw_column(draw, front, 128 * SS)
        draw_column(draw, back, 384 * SS)
        Image.fromarray(encode(img)).save(os.path.join(OUT, name + '.png'))
        print(name, 'ok')
