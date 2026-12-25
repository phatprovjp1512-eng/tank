"""Da Oanh (Ke Nhai until one knows her name), the boss of the opening: the nurse of the last night shift. Tall, bent, hair down to the floor. Where her eyes were
there is only skin. Her hair has gone on growing for twelve years; it stands behind her like the legs of a spider, and in every
tress hangs the face of somebody who once answered her, with the voice she took. She hears, she does not see.
Cell 176 x 176, the feet at (88, 166): she is nearly three times as tall as anybody who fights her."""
from math import cos, pi, sin

from brush import Brush, Ramp, spline
from foes import COLUMNS

HAIR = Ramp('08070f 100e1a 1a1829 2b2a44 4a4d74 8b93bd')
SKIN = Ramp('2c3350 5a6684 8f9db2 bfc9d2 e4e9e6 fbfcf4')
DRESS = Ramp('1e2438 3f4c64 6f7f94 a3b2bc d0d8d6 f0f2e8')
MASK = Ramp('323a56 6c7694 a6b0bc d6dad4 f2f0e2 fffdf4')
CAP = Ramp('2a3048 5c6a84 98a6b4 cdd6d6 eef0e6 ffffff')
BRASS = Ramp('2a1810 5e3a1c 9a6a2a d0a040 f0d070 fff2b4')
MOUTH = Ramp('050308 0c060e 1c0a16 3a1022 6a1c30 a03a44')
W, H, AX, AY = 176, 176, 88, 166


def tress(b, pts, w=4.2, lum=.4):
    """A long lock of hair: many strands lying side by side, none of them quite the same way, loose hairs standing off."""
    line = spline(pts, False, 10); n = len(line)
    def lie(off, amp, ph, a=0, z=1.0):                                      # one strand: beside the middle, wavering, thinner to the end
        out = []
        for i in range(a, int(n * z), 3):
            t = i / n; x, y = line[i]; u, v = line[min(n - 1, i + 3)]; p, q = line[max(0, i - 3)]; dx, dy = u - p, v - q; h = max(.01, (dx * dx + dy * dy) ** .5)
            d = off * w * (1 - .62 * t) + amp * sin(t * 9 + ph); out.append((x - dy / h * d, y + dx / h * d, max(.5, w * .5 * (1 - .72 * t))))
        return out
    for off, amp, ph, k in ((-.62, 1.3, 0, lum - .16), (.66, 1.5, 2.1, lum - .1), (.02, .9, 4.0, lum + .06)):
        b.put(b.limb(lie(off, amp, ph)), HAIR, k, soft=1.1, form=.42, grain=.22, tex='up', edge=1, cast=.3)
    for off, amp, ph, c, q in ((-.7, 1.4, .3, '#5a6292', .8), (-.1, 1.2, 3.6, '#7e88b8', .75), (.5, 1.5, 2.4, '#3a3e62', .8), (.9, 1.7, 1.2, '#14131f', .9)):
        b.line([(x, y) for x, y, _ in lie(off, amp, ph, 5, .93)], .75, c, a=q)
    for i in range(7, n - 6, 9):                                            # what has come loose
        x, y = line[i]; q = 1 if i % 2 else -1; b.line([(x, y), (x + q * (w * .8 + 1.6), y + 3.4), (x + q * (w * .8 + .6), y + 8.4)], .6, '#14131f', a=.95)


def face(b, x, y, rot=0, s=1.0, kind=0, awake=0):
    """The face of one she has kept, no more than a mask: white, the lids shut, the mouth still saying what it said last."""
    b.spin(x, y, rot)
    for q in (-1, 1):                                                       # it hangs in the hair, not on it
        b.put(b.limb([(x + q * 1.5 * s, y - 13 * s, 2.2 * s), (x + q * 7.4 * s, y - 5 * s, 2.0 * s), (x + q * 7.8 * s, y + 5 * s, 1.5 * s), (x + q * (6 + kind) * s, y + 15 * s, .5)]), HAIR, .4, soft=1, form=.5, edge=1, cast=.35)
    f = b.put(b.poly([(x - 6.4 * s, y - 5.4 * s), (x - 3 * s, y - 9.6 * s), (x + 3 * s, y - 9.6 * s), (x + 6.4 * s, y - 5.4 * s), (x + 6.4 * s, y + 1.6 * s), (x + 3.6 * s, y + 8.8 * s), (x, y + 10.8 * s), (x - 3.6 * s, y + 8.8 * s), (x - 6.4 * s, y + 1.6 * s)]), MASK, .8, soft=2, form=.34, fall=.16, edge=1, cast=.4)
    for q in (-1, 1):
        b.wash(b.ell(x + q * 3.0 * s, y - 2.6 * s, 2.3 * s, 1.9 * s), '#3c4668', .9, .5, clip=f)
        b.line([(x + q * 4.9 * s, y - 2.4 * s, .6), (x + q * 3.0 * s, y - (1.2 if kind != 1 else 2.6) * s, 1), (x + q * 1.1 * s, y - 2.2 * s, .6)], 1.0 * s, '#0c0c1c')
        b.line([(x + q * 5 * s, y - (6.4 if kind != 2 else 5) * s), (x + q * 1.6 * s, y - (5 if kind != 2 else 6.6) * s)], .7 * s, '#5a6684', a=.8)
    o = (3.6, 2.4, 4.4)[kind] + awake * 1.6
    m = b.put(b.ell(x, y + 4.6 * s, (2.2, 3.0, 2.5)[kind] * s, o * .82 * s), MOUTH, .1, soft=.5, form=.3, edge=.9, cast=0)
    b.wash(b.ell(x, y + (4.6 + o * .4) * s, 1.3 * s, o * .3 * s), '#6a1c30', .7, .6, clip=m)
    b.line([(x - 2.6 * s, y - 8.2 * s), (x + 1.4 * s, y - 8.4 * s)], .9 * s, '#fffef6', a=.9)
    b.line([(x - 3.4 * s, y - 10.6 * s), (x + 3.4 * s, y - 10 * s)], 1.5 * s, '#8c1a28')                       # the red thread it is tied up with
    b.spin()


def hand(b, x, y, a, spread=.24, long=17, curl=.3, ramp=SKIN):
    """A hand with fingers that are too long. a: where it points, in radians."""
    t = a + 2.6 * spread + .5
    b.put(b.limb([(x, y, 1.8), (x + 5 * cos(t), y + 5 * sin(t), 1.5), (x + 9 * cos(t - .4), y + 9 * sin(t - .4), .6)]), ramp, .5, soft=1, form=.4, edge=1, cast=.3)
    b.put(b.limb([(x - 3 * cos(a), y - 3 * sin(a), 2.0), (x + 1.5 * cos(a), y + 1.5 * sin(a), 3.5), (x + 4 * cos(a), y + 4 * sin(a), 3.4)]), ramp, .62, soft=1.4, form=.36, edge=.8, cast=.3)
    for i in (0, 3, 1, 2):
        t = a + (i - 1.5) * spread
        n = long * (1 - .13 * abs(i - 1.6))
        k = (i - 1.5) * .08 + curl
        x0, y0 = x + 3.4 * cos(a) - (i - 1.5) * 1.7 * sin(a), y + 3.4 * sin(a) + (i - 1.5) * 1.7 * cos(a)
        xm, ym = x0 + n * .5 * cos(t), y0 + n * .5 * sin(t)
        xe, ye = xm + n * .52 * cos(t + k), ym + n * .52 * sin(t + k)
        b.put(b.limb([(x0, y0, 1.55), (xm, ym, 1.5), (xe, ye, .55)]), ramp, .7, soft=.9, form=.4, edge=1, cast=.3)
        b.line([(xe - 3.2 * cos(t + k), ye - 3.2 * sin(t + k)), (xe + .8 * cos(t + k), ye + .8 * sin(t + k))], 1.2, '#2a1c34')            # nails


def arm(b, sh, el, wr, sleeve=5.6):
    """The wide sleeve of an ao dai falls open at the elbow; out of it comes a forearm of skin and bone."""
    b.put(b.limb([(el[0], el[1], 2.7), ((el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2, 2.3), (wr[0], wr[1], 1.7)]), SKIN, .54, soft=1.4, form=.46, edge=1, cast=.4)
    dx, dy = wr[0] - el[0], wr[1] - el[1]
    L = (dx * dx + dy * dy) ** .5 or 1
    ux, uy = dx / L, dy / L
    ax, ay = el[0] - sh[0], el[1] - sh[1]
    A = (ax * ax + ay * ay) ** .5 or 1
    vx, vy = ax / A, ay / A
    # above the arm the cloth lies on it, below it hangs away
    side = 1 if -uy * 0 + ux * 1 >= 0 else -1
    nx, ny = -vy, vx
    if ny < 0:
        nx, ny = -nx, -ny                                                  # the lower side
    mx, my = -uy, ux
    if my < 0:
        mx, my = -mx, -my
    end = (el[0] + ux * 9, el[1] + uy * 9)
    pts = [(sh[0] - nx * 4.8 - vx * 2, sh[1] - ny * 4.8 - vy * 2), (el[0] - nx * 4.0, el[1] - ny * 4.0), (end[0] - mx * 3.2, end[1] - my * 3.2, 1), (end[0] + mx * 1 - ux * 2, end[1] + my * 1 - uy * 2), (end[0] + mx * 4 + ux * 3, end[1] + my * 4 + uy * 3 + 1, 1),
           (end[0] + mx * 6 - ux * 3, end[1] + my * 6 - uy * 3 + 1), (end[0] + mx * 9 + ux * 1, end[1] + my * 9 + uy + 4, 1), (el[0] + nx * 8.4, el[1] + ny * 8.4 + 2), ((sh[0] + el[0]) / 2 + nx * 5.6, (sh[1] + el[1]) / 2 + ny * 5.6), (sh[0] + nx * 5.4, sh[1] + ny * 5.4)]
    b.put(b.poly(pts), DRESS, .56, soft=2.4, form=.46, fall=.2, edge=1, cast=.45, folds=[([(sh[0] + nx * 1.4, sh[1] + ny * 1.4), (el[0] + nx * 2.6, el[1] + ny * 2.6), (end[0] + mx * 4, end[1] + my * 4)], 1.0, -.2)])


def lock(b, pts, w, lum=.44, light=True):
    """One heavy strand of hair, wide above, a point below."""
    b.put(b.limb([(x, y, max(.5, w * (1 - (i / (len(pts) - 1)) ** 1.6))) for i, (x, y) in enumerate(pts)]), HAIR, lum, soft=1.8, form=.5, grain=.12, tex='up', edge=.95, cast=.35)
    if light:
        b.line([(x - w * .34, y, 1 - i / len(pts)) for i, (x, y) in enumerate(pts[:-1])], .9, '#5e648e', a=.75)


def nhai_(b, act, k):
    u = sin(k * 2 * pi) if act == 'move' else 0
    v = cos(k * 2 * pi) if act == 'move' else 0
    wind, hit, limp = act == 'wind', act == 'strike', act == 'stun'
    open_ = {'wind': .12, 'strike': 1 if k else .7, 'stun': .3}.get(act, .1 + .06 * abs(u))
    tilt = {'wind': -14 - 26 * k, 'strike': 7 if k else 3, 'stun': 24}.get(act, 5 * u - 6)
    up = {'move': 1.6 * v, 'wind': 3 * k, 'strike': -4 if k else 2, 'stun': -11}[act]          # how high she hangs
    lean = {'wind': -5 * k, 'strike': 9 if k else 3, 'stun': 3}.get(act, 2 * u)
    y0 = -4 - up
    sx, sy = lean * .7, y0 - 88                                             # the middle of the shoulders
    hx, hy = lean + (2 if not hit else 5), y0 - (117 if not limp else 103)              # the middle of the face

    # ---- The hair that stands behind her: up over her shoulders and down again, a face at each end
    for i, (far, high, low, lag) in enumerate(((66, 128, 58, 0), (52, 142, 92, 1.1), (74, 102, 24, 2.2))):
        for q in (-1, 1):
            s = 3.2 * sin(k * 2 * pi + lag + q) if act == 'move' else 0
            rise = {'wind': 10 * k, 'strike': 4, 'stun': -34}.get(act, 0)
            reach = {'wind': 1 - .1 * k, 'strike': 1.1 if k else 1.04, 'stun': .92}.get(act, 1)
            X = q * far * reach + lean * .4 + s
            top = min(-14, y0 - high - rise + (6 if q > 0 else 0))
            end = min(-15, y0 - low - rise * .8 + s * .6) if not limp else -15 - i * 2
            if hit and k:                                                   # they come down in front of her
                X, end = q * (far * .98) + 8, y0 - low * .8 + 12
                end = min(end, -15)
            tress(b, [(sx + q * 5, sy + 6), (sx + q * far * .42, top + 16), (X * .86, top), (X + q * 3, (top + end) / 2), (X, end - 11)], 4.8 - i * .4, .42 - i * .03)
            face(b, X, end, {'strike': q * 18, 'stun': 62 * q}.get(act, q * 6 + s * 2), 1.06 - i * .07, (i + (q > 0) * 2) % 3, 1 if hit else .4 * abs(s) / 3.2)

    # ---- The hair behind: a black cloak down to the floor, its ends lie on it
    sway = 3 * u
    b.put(b.poly([(hx - 10, hy - 17), (hx + 10, hy - 17), (hx + 21, hy + 2), (sx + 27, sy + 18), (sx + 30 + sway * .5, y0 - 34), (38 + sway, -1.5, 1), (27 + sway, -7), (20 + sway, 1, 1), (8 + sway * .6, -6), (-3, 1.6, 1), (-13 + sway * .6, -6), (-24 + sway, 1, 1), (-30 + sway, -8), (-40 + sway, -1, 1),
                  (sx - 31 + sway * .5, y0 - 36), (sx - 28, sy + 16), (hx - 21, hy + 2)]), HAIR, .36, soft=6, form=.5, fall=.16, grain=.14, tex='up', edge=1, cast=.4,
          folds=[([(hx - 17, hy + 6), (sx - 23, sy + 26), (sx - 27, y0 - 30), (-32 + sway, -6)], 2.2, -.2), ([(hx + 17, hy + 6), (sx + 22, sy + 26), (sx + 25, y0 - 30), (30 + sway, -8)], 2.2, -.2), ([(sx - 20, sy + 30), (-20 + sway, -8)], 1.4, .16), ([(sx + 19, sy + 30), (17 + sway, -8)], 1.4, .16)])

    for q in (-1, 1):
        for i, (x1, x2, x3, w) in enumerate(((26, 33, 47, 4.4), (22, 27, 36, 3.8), (29, 38, 56, 2.6))):
            s = sway * (1 + i * .3)
            lock(b, [(sx + q * 18, sy + 6 + i * 4), (sx + q * x1, sy + 34), (q * x2 + s * .6, y0 - 22), (q * x3 + s, 0 - i % 2)], w, .36 + .04 * i, light=i < 2)

    # ---- The far arm
    if wind:
        arm(b, (sx + 13, sy + 5), (sx + 30, sy + 24 - 3 * k), (sx + 33, sy + 47 - 6 * k)); hand(b, sx + 33.4, sy + 51 - 6 * k, 1.5, .26, 18, .3)
    elif hit:
        arm(b, (sx + 13, sy + 6), (sx + 34, sy + 4 + 8 * k), (sx + 56 - 6 * k, sy + 14 + 22 * k)); hand(b, sx + 58 - 6 * k, sy + 17 + 23 * k, .8, .34, 20, .16)
    elif limp:
        pass
    else:
        arm(b, (sx + 13, sy + 5), (sx + 22 + u, sy + 28), (sx + 23 + 2 * u, sy + 54)); hand(b, sx + 23.4 + 2 * u, sy + 58, 1.5, .17, 20, .1)

    # ---- The white dress of the night shift: narrow, wet at the hem
    hem = [(20 + sway * .7, -7, 1), (15 + sway * .7, -13), (11 + sway * .7, -3, 1), (5 + sway * .5, -10), (0 + sway * .5, -2, 1), (-6 + sway * .5, -11), (-12 + sway * .7, -3, 1), (-15 + sway * .7, -12), (-21 + sway * .7, -6, 1)]
    d = b.put(b.poly([(sx - 5, sy - 5), (sx + 5, sy - 5), (sx + 15, sy + 1), (sx + 12, sy + 18), (sx * .6 + 9, y0 - 56), (sx * .3 + 15, y0 - 32)] + hem + [(sx * .3 - 15, y0 - 32), (sx * .6 - 9, y0 - 56), (sx - 12, sy + 18), (sx - 15, sy + 1)]), DRESS, .62, soft=4.4, form=.46, fall=.34, grain=.07, edge=1, cast=.5,
              folds=[([(sx * .6 - 3, y0 - 54), (-5 + sway * .4, y0 - 26), (-8 + sway * .6, -10)], 1.5, -.24), ([(sx * .6 + 5, y0 - 54), (8 + sway * .4, y0 - 26), (10 + sway * .6, -10)], 1.5, -.22), ([(sx - 7, sy + 8), (sx * .6 - 6, y0 - 58)], 1.1, -.16), ([(sx * .4 + 1, y0 - 44), (1 + sway * .5, -10)], 1.1, .14)])
    for x, y, rx, ry, a in ((-8, -12, 10, 12, .62), (9, -14, 9, 13, .6), (0, -7, 20, 6, .7), (sx * .6 + 4, y0 - 60, 5, 8, .22)):          # damp that has climbed up it
        b.wash(b.ell(x, y, rx, ry), '#2a3a52', a, 2.2, clip=d)
    for i in range(4): b.put(b.ell(sx + .8 - i * .1, sy + 5 + 6.4 * i, 1.0, 1.0), SKIN, .3, soft=.4, edge=.8, cast=0)        # buttons down the front
    b.put(b.poly([(sx * .6 - 10, y0 - 59), (sx * .6 + 10, y0 - 59), (sx * .6 + 10.6, y0 - 54.6), (sx * .6 - 10.6, y0 - 54.6)]), DRESS, .44, soft=.8, form=.3, edge=1, cast=.3)              # the belt of the apron
    ap = b.put(b.poly([(sx * .6 - 8.6, y0 - 54), (sx * .6 + 8.6, y0 - 54), (sx * .4 + 12.6, y0 - 30), (sx * .3 + 13 + sway * .4, -23), (sx * .3 - 13 + sway * .4, -22), (sx * .4 - 12.6, y0 - 30)]), CAP, .7, soft=2.4, form=.34, fall=.24, grain=.05, edge=1, cast=.35, folds=[([(sx * .5 - 4, y0 - 50), (-7 + sway * .4, -25)], 1.2, -.18)])
    b.wash(b.ell(sx * .3 - 4 + sway * .3, -28, 9, 7), '#54607a', .6, 1.8, clip=ap); b.wash(b.ell(sx * .4 + 5, y0 - 34, 4, 6), '#6a4a4e', .4, 1.2, clip=ap)
    b.put(b.poly([(sx * .4 + 2.6, y0 - 49), (sx * .4 + 8.0, y0 - 51), (sx * .4 + 9.2, y0 - 43), (sx * .4 + 3.6, y0 - 42)], False), BRASS, .9, soft=.6, form=.2, edge=1, cast=.2)          # a letter in the pocket, for twelve years
    b.put(b.poly([(sx * .4 + 1.4, y0 - 45), (sx * .4 + 10.4, y0 - 45), (sx * .4 + 10.2, y0 - 37), (sx * .4 + 1.8, y0 - 37)], False), CAP, .56, soft=.8, form=.3, edge=1, cast=.3)
    b.put(b.poly([(sx - 11, sy + 12), (sx - 3, sy + 11.4), (sx - 2.8, sy + 15.6), (sx - 10.8, sy + 16.4)], False), BRASS, .7, soft=.6, form=.2, edge=1, cast=.2)                         # her badge
    b.line([(sx - 9.4, sy + 14.2), (sx - 4.4, sy + 13.7)], .9, '#5e3a1c')

    # ---- The neck: too long, bent forwards
    b.put(b.limb([(sx, sy + 1, 5.0), (sx * .5 + hx * .5 - 1.6, (sy + hy + 15) / 2, 4.0), (hx - .4, hy + 12, 4.2)]), SKIN, .42, soft=2, form=.46, edge=1, cast=.4, folds=[([(sx + 1.6, sy - 2), (hx + 1, hy + 14)], .8, -.2), ([(sx - 2.4, sy - 2), (hx - 2, hy + 14)], .8, -.14)])
    b.line([(sx - 5.6, sy - 3), (sx, sy - 1.2), (sx + 5.6, sy - 3)], 1.4, '#8a98a8')                                             # the collar

    # ---- The head
    keep = (b.k, b.dx, b.dy)
    big = 1.24
    b.k, b.dx, b.dy = keep[0] * big, (hx + keep[1]) / big - hx, (hy + 12 + keep[2]) / big - hy - 12
    b.spin(hx, hy + 12, tilt)
    jaw = 13 * open_
    f = b.put(b.poly([(hx - 11.4, hy - 9), (hx - 5, hy - 15), (hx + 5, hy - 15), (hx + 11.4, hy - 9), (hx + 12, hy + 2), (hx + 9.4, hy + 10 + jaw * .4), (hx + 4, hy + 15.6 + jaw), (hx - 4, hy + 15.6 + jaw), (hx - 9.4, hy + 10 + jaw * .4), (hx - 12, hy + 2)]), SKIN, .74, soft=4, form=.36, fall=.18, grain=.03, edge=1, cast=.5)
    for q in (-1, 1):                                                       # no eyes: skin sunk where they were
        b.wash(b.ell(hx + q * 5.4, hy - .6, 4.2, 3.5, q * 8), '#2c3860', .9, 1.0, clip=f)
        b.wash(b.ell(hx + q * 5.4, hy + .1, 3.0, 2.4), '#0e1228', .85, .6, clip=f)
        b.line([(hx + q * 8.4, hy + .8, .5), (hx + q * 5.4, hy + 2.5, 1), (hx + q * 2.6, hy + 1.2, .5)], .7, '#1c2440', a=.8)               # the lid that has grown shut
        for j in range(3):                                                 # what has run down from there
            b.line([(hx + q * (4 + j * 1.5), hy + 3, 1), (hx + q * (4.2 + j * 1.6), hy + 6 + (j * 5 % 4), .6)], .55, '#34426a', a=.55)
        b.wash(b.ell(hx + q * 8.4, hy + 8, 2.6, 4.6), '#5a6a88', .5, 1.2, clip=f)                 # hollow cheeks
    b.line([(hx + .8, hy + .6, .4), (hx + 1.3, hy + 4.4, 1), (hx - .4, hy + 5, .6)], .7, '#6a7a96', a=.9)
    # The mouth goes from ear to ear.
    if open_ < .2:
        b.line([(hx - 9.6, hy + 7.0, .5), (hx - 5, hy + 9.6, 1), (hx, hy + 10.3, 1), (hx + 5, hy + 9.6, 1), (hx + 9.6, hy + 7.0, .5)], 1.7, '#12060e')
        for j in range(-3, 4):                                             # sewn once, with thread; it did not hold
            x, y = hx + j * 2.5, hy + 10.2 - abs(j) * .75
            b.line([(x, y - 1.7), (x + .5, y + 1.9)], .6, '#7c1626')
    else:
        g = 5 + 15 * open_
        m = b.put(b.poly([(hx - 10, hy + 6.4), (hx - 4, hy + 8), (hx + 4, hy + 8), (hx + 10, hy + 6.4), (hx + 7.6, hy + 8 + g * .6), (hx + 2.6, hy + 7.4 + g), (hx - 2.6, hy + 7.4 + g), (hx - 7.6, hy + 8 + g * .6)]), MOUTH, .1, soft=1.4, form=.3, edge=1, cast=0)
        b.wash(b.ell(hx, hy + 8 + g * .72, 4.6, g * .3), '#6a1c30', .8, 1, clip=m)
        for j in range(-3, 4):                                             # teeth, small and many
            x = hx + j * 2.5
            b.put(b.poly([(x - 1.1, hy + 7.4 - abs(j) * .3), (x + 1.1, hy + 7.4 - abs(j) * .3), (x + .3, hy + 10.8 - abs(j) * .3, 1)], False), SKIN, .8, soft=.4, edge=.5, cast=0, clip=m)
            b.put(b.poly([(x * .72 + hx * .28 - .9, hy + 7.2 + g - abs(j) * .7), (x * .72 + hx * .28 + .9, hy + 7.2 + g - abs(j) * .7), (x * .72 + hx * .28, hy + 4.6 + g - abs(j) * .7, 1)], False), SKIN, .66, soft=.4, edge=.5, cast=0, clip=m)
        for q in (-1, 1):                                                  # the threads that have torn
            b.line([(hx + q * 5, hy + 7.6), (hx + q * 4.4, hy + 7 + g * .75)], .6, '#a8262e', a=.9)
            b.line([(hx + q * 8, hy + 7.4), (hx + q * 6.6, hy + 7 + g * .5)], .6, '#a8262e', a=.9)

    # ---- The hair in front: parted, one side over the face
    b.put(b.poly([(hx - 1, hy - 15.4), (hx - 9, hy - 14), (hx - 14, hy - 5), (hx - 14.6, hy + 8), (hx - 12, hy + 15), (hx - 10.4, hy + 2), (hx - 8, hy - 6), (hx - 2.6, hy - 11)]), HAIR, .46, soft=2.4, form=.5, grain=.12, tex='up', edge=1, cast=.45)
    b.put(b.poly([(hx - 3, hy - 16), (hx + 9, hy - 14.4), (hx + 14.4, hy - 5), (hx + 15, hy + 8), (hx + 12.6, hy + 17), (hx + 10, hy + 6), (hx + 8.4, hy - 4), (hx + 3, hy - 10)]), HAIR, .44, soft=2.4, form=.5, grain=.12, tex='up', edge=1, cast=.45)
    b.put(b.ell(hx, hy - 14, 13, 6.6), HAIR, .52, soft=3, form=.5, grain=.12, tex='up', edge=.5, cast=.3)
    b.line([(hx - 8, hy - 17.6), (hx - 1, hy - 19), (hx + 6, hy - 18)], 1.1, '#7a82b4', a=.8)
    fly = 5 * (hit and k)
    lock(b, [(hx + 2, hy - 14), (hx + 9.0 + fly * .3, hy - 6), (hx + 10.4 + fly, hy + 9), (hx + 9.0 + fly * 1.4, hy + 25)], 2.5)
    lock(b, [(hx - 3, hy - 14), (hx - 9.6, hy - 6), (hx - 10.8 - fly, hy + 9), (hx - 9.4 - fly * 1.4, hy + 22)], 2.3)
    lock(b, [(hx + 1, hy - 14), (hx + 2.4, hy - 8), (hx + 1.6 + fly * .4, hy - 2), (hx + 2.6, hy + 5)], 1.1, light=False)
    # the cap of a nurse, still pinned on, gone grey
    cp = b.put(b.poly([(hx - 12.4, hy - 13.6, 1), (hx - 10.6, hy - 23.4), (hx - 3, hy - 25.4), (hx + 6, hy - 24.6), (hx + 11.4, hy - 20.6), (hx + 12.4, hy - 12.6, 1), (hx + 5, hy - 16.4), (hx - 4, hy - 17)]), CAP, .7, soft=2, form=.4, fall=.2, grain=.06, edge=1, cast=.45)
    b.line([(hx - 11.4, hy - 16.6), (hx - 4, hy - 19.8), (hx + 5, hy - 19.4), (hx + 11.6, hy - 15.8)], 1.5, '#8c2a34', clip=cp)
    b.wash(b.ell(hx + 6, hy - 20, 4, 3.4), '#5a6076', .55, 1.0, clip=cp); b.line([(hx - 9, hy - 22), (hx - 3, hy - 24), (hx + 2, hy - 23.8)], .9, '#ffffff', a=.8)
    b.spin()
    b.k, b.dx, b.dy = keep

    # ---- Hair over the shoulders, in front of the dress
    lock(b, [(hx - 12, hy + 6), (sx - 14, sy + 8), (sx - 13 + sway * .3, sy + 34), (sx - 16 + sway * .6, sy + 60)], 4.6)
    lock(b, [(hx + 12, hy + 6), (sx + 13, sy + 6), (sx + 14 + sway * .3, sy + 28), (sx + 11 + sway * .6, sy + 50)], 4.0)

    # ---- The near arm
    if wind:                                                                # the hand goes up behind the ear: she listens
        wx, wy = hx - 33 - 2 * k, hy + 14 + 3 * k
        arm(b, (sx - 13, sy + 5), (sx - 36, sy + 22 - 4 * k), (wx - 2, wy + 7)); hand(b, wx - 1, wy + 4, -1.25, .2, 16, .5)
    elif hit:
        arm(b, (sx - 13, sy + 6), (sx - 34, sy + 12 + 4 * k), (sx - 46 + 16 * k, sy + 34 + 12 * k)); hand(b, sx - 46 + 17 * k, sy + 37 + 12 * k, 1.6 - .5 * k, .32, 19, .16)
    elif limp:                                                              # both hands over the ears
        for q in (-1, 1):
            wx, wy = hx + q * 20 + 5, hy + 12 + q * 7
            arm(b, (sx + q * 12, sy + 6), (sx + q * 31, sy + 20), (wx + q * 2, wy + 4)); hand(b, wx + q, wy, -pi / 2 - q * .3, .22, 14, -.24 * q)
    else:                                                                   # one of the faces held out by its hair: does anybody know this voice?
        wx, wy = sx - 20 - u, sy + 47 + u
        face(b, wx - 4, wy + 25 + .6 * u, 5 + 4 * u, 1.08, 0, .6)
        arm(b, (sx - 13, sy + 5), (sx - 27 - u, sy + 27), (wx, wy)); tress(b, [(wx + 1, wy + 3), (wx - 2, wy + 8), (wx - 4, wy + 15)], 3.0, .44); hand(b, wx, wy + 2, 1.35, .2, 13, .5)


def nhai(c):
    b = Brush(W, H, AX, AY, 1.0)
    nhai_(b, *COLUMNS[c])
    return b.image(outline=.22, gamma=.92)
