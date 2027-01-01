"""Chữ trong tranh: the words of the painted exhibits, three times as fine as the picture they stand in.

An exhibit is 264 x 168 dots. A capital of five dots is enough for a cartoon of handwriting and far too little for a Vietnamese word with
two marks on one letter. So every exhibit that carries words is painted twice, with them and without (chu.MUTE). The sheet gets the one
without; the difference, at 792 x 504, goes into truyen-chu.png, and the game lays it over (tale-ui.js: exhibit). Whatever covers a word
in the picture (a fold, a thumb, a stamp) still covers it, because only what is really seen of the word is different.
`truyen.chu` in the manifest: name -> [[x, y, w, h, dx, dy], ...], bands of lines and where each belongs on the big page."""
import numpy as np
from PIL import Image

import chu

Z = 3


def cut(make):
    """make: the function that paints it. Returns (the small picture, [(band, dx, dy), ...])."""
    chu.MUTE = False; loud = make(); im = getattr(loud, 'im', None)
    if im is None: return loud.image(), []
    chu.MUTE = True
    try: still = make()
    finally: chu.MUTE = False
    size = (loud.w * Z, loud.h * Z); a, b = (np.asarray(q.im.resize(size, Image.BOX), np.int16) for q in (loud, still)); on = np.abs(a - b).max(2) > 10
    if on.sum() < 40: return loud.image(), []
    ready = Image.fromarray(np.dstack([a.clip(0, 255).astype(np.uint8), on.astype(np.uint8) * 255]), 'RGBA'); rows = on.any(1); out = []; y = 0
    while y < len(rows):
        if not rows[y]: y += 1; continue
        e = y
        while e < len(rows) and rows[e]: e += 1
        cols = on[y:e].any(0); x0, x1 = int(cols.argmax()), int(len(cols) - cols[::-1].argmax()); out.append((ready.crop((x0, y, x1, e)), x0, y)); y = e
    return still.image(), out
