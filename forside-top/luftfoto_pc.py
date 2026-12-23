#!/usr/bin/env python3
"""Laver luftfotoet til forsidens top på pc: images/front-oer-pc.jpg/.webp og den store -xl til skarpe skærme.
Laver også telefonens udgaver af samme foto: images/front-oer.jpg/.webp og front-oer-m.webp.

Fotoet er Folketidendes større udgave, skåret som det gamle udsnit (3600 x 2489) plus det
vand, der er til højre for Østerhoved (3665 x 2489). Den ligger ikke i repoet, for så ville den
ligge offentligt på siden, men i projektets filer: luftfoto-kvalitet/kilde/luftfoto-stor-bred.jpg.
Masken til udtoningen regnes stadig på den gamle images/hero-luftfoto-oer.jpg, så overgangen er præcis den samme.

Fotoet slutter lige vest for Askø, og på pc står teksten i havet til venstre for øen.
Derfor tones fotoets venstre side ud i de farver, havet tegnes videre med i styles.css (--kv):
land (Askø og havnen) holdes skarpt, det lyse lavvand følger kysten et stykke (smalt ved
vestspidsen, bredere mod øst), og resten af vandet glider ud over ca. en tredjedel af bredden.

Til højre slutter fotoet lige efter Østerhoved. Dér tones vandet på samme måde ud i farverne --kh, som havet tegnes videre med.

Kør fra repo-roden:  python3 forside-top/luftfoto_pc.py luftfoto-stor-bred.jpg     (kræver numpy, scipy og Pillow)
Ændres KV her, skal --kv i styles.css ("Forsidens top på pc") ændres til det samme.
--kh læses direkte fra styles.css. Fotoet er --f gange så bredt som det gamle udsnit (--w); det tal står også i styles.css.
"""
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

KILDE = 'images/hero-luftfoto-oer.jpg'          # kun til masken
STOR = sys.argv[1]                              # det, man ser
UD = 'images/front-oer-pc'
XL = 3200                                       # bredden på den store udgave
# Farverne i fotoets venstre kant, oppefra og ned (samme som --kv i styles.css), jævnt fordelt
KV = ('b4e6f9 bde5f9 cceaf8 d3e8f6 cfe7f4 a2d7f2 7bc3e9 6aa6cf 65a6ca 5ea8da 55a2d5 4390c6 2b6eb0 21609c '
      '1e588b 1d567b 2a566c 3c636c 385c60 25464b 0c2938 071b2f 061828 041425 03121e 04101c 030e1a 020c17').split()
KYST_SMAL, KYST_BRED = 14, 260   # hvor langt det lyse vand følger kysten ved vestspidsen og længere mod øst (fotopixels)
BRED, BRED_FEMOE = .36, .26      # hvor langt ind i fotoet havet tones ud (andel af bredden), ved Askø og oppe ved Femø


def blød(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


im = Image.open(KILDE).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(np.float32)
# Sidste farve står ved 100 %, de øvrige med 100/28 % imellem (som i CSS-gradienten)
pos = np.array([i * 100 / 28 for i in range(len(KV) - 1)] + [100]) / 100 * (H - 1)
kv = np.stack([np.interp(np.arange(H), pos, [int(h[c:c + 2], 16) for h in KV]) for c in (0, 2, 4)], 1)

# Land = grønt eller sandfarvet, kun Askø (den største sammenhængende flade midt i billedet)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
yy, xx = np.mgrid[0:H, 0:W]
land = ((g > b + 10) | (r > b + 5)) & (yy > .33 * H) & (yy < .8 * H)
s = 4
lm = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).resize((W // s, H // s), Image.BILINEAR)) > 127
lm = ndi.binary_opening(lm, iterations=2)
maerker, n = ndi.label(lm)
if n:
    lm = maerker == 1 + int(np.argmax(ndi.sum(lm, maerker, range(1, n + 1))))
lm = ndi.binary_fill_holes(ndi.binary_closing(lm, iterations=3))
hy, hx = np.mgrid[0:lm.shape[0], 0:lm.shape[1]]
lm |= ((hx / lm.shape[1] - .061) / .019) ** 2 + ((hy / lm.shape[0] - .686) / .021) ** 2 < 1   # havnen og molerne

afstand = ndi.distance_transform_edt(~lm) * s
afstand = np.asarray(Image.fromarray(afstand.astype(np.float32)).resize((W, H), Image.BILINEAR))
rand = KYST_SMAL + (KYST_BRED - KYST_SMAL) * blød(xx / (.30 * W)) ** 1.4
ved_land = ndi.gaussian_filter(1 - blød(afstand / rand), 3)

bredde = BRED_FEMOE + (BRED - BRED_FEMOE) * blød((yy / H - .27) / .1)
x = np.clip(xx / (bredde * W), 0, 1)
ude = x * x * x * (x * (x * 6 - 15) + 10)

alfa = (1 - (1 - ved_land) * (1 - ude)).astype(np.float32)
stor = Image.open(STOR).convert('RGB')
F = stor.width / 3600                           # hele fotoet i forhold til det gamle udsnit


def lodret(farver, h):
    """Farvelisten som en lodret stribe på h punkter (samme placering som i CSS-gradienten)."""
    p = np.array([i * 100 / 28 for i in range(len(farver) - 1)] + [100]) / 100 * (h - 1)
    return np.stack([np.interp(np.arange(h), p, [int(f[c:c + 2], 16) for f in farver]) for c in (0, 2, 4)], 1).astype(np.float32)


KH = re.findall(r'#([0-9a-f]{6})', re.search(r'--kh:(.*?);', open('styles.css').read())[1])


def hoejre():
    """Masken til højre side: land holdes skarpt, vandet tones ud mod fotoets kant."""
    b4, h4 = round(W * F / s), H // s
    lille = np.asarray(stor.resize((b4, h4), Image.LANCZOS)).astype(np.float32)
    r, g, b = lille[..., 0], lille[..., 1], lille[..., 2]
    y, x = np.mgrid[0:h4, 0:b4]
    land = ndi.binary_opening(((g > b + 10) | (r > b + 5)) & (y > .45 * h4) & (y < .8 * h4), iterations=2)
    nr, antal = ndi.label(land)
    land = nr == 1 + int(np.argmax(ndi.sum(land, nr, range(1, antal + 1))))
    land = ndi.binary_fill_holes(ndi.binary_closing(land, iterations=3))
    d, u = ndi.distance_transform_edt(~land) * s, x / b4
    spids = np.where(land.any(0))[0].max() / b4
    rand = 16 + 134 * blød((spids - u) / .42) ** 1.3
    vand = np.maximum(1 - blød(d / rand), 1 - blød((u - .60) / .385))
    vand = ndi.gaussian_filter(vand, (3, 16), mode='nearest') * (1 - blød((u - .90) / .095))
    m = np.maximum(ndi.gaussian_filter(1 - blød(d / 16), 1), vand)
    m[:, -2:] = 0
    return m.astype(np.float32)


HOEJRE = hoejre()


def gem(navn, bredde, webp, jpg=None):
    """bredde er bredden på det gamle udsnit; filen bliver F gange så bred."""
    h, hel = round(bredde * H / W), round(bredde * F)
    ud = np.asarray(stor.resize((hel, h), Image.LANCZOS)).astype(np.float32)
    v = np.ones((h, hel), np.float32)
    v[:, :bredde] = np.asarray(Image.fromarray(alfa).resize((bredde, h), Image.BICUBIC)).clip(0, 1)
    m = np.asarray(Image.fromarray(HOEJRE).resize((hel, h), Image.BICUBIC)).clip(0, 1)
    for maske, farver in ((v, KV), (m, KH)):
        ud = ud * maske[..., None] + lodret(farver, h)[:, None] * (1 - maske[..., None])
    ud = Image.fromarray(ud.round().clip(0, 255).astype(np.uint8))
    ud.save(navn + '.webp', quality=webp, method=6)
    if jpg:
        ud.save(navn + '.jpg', quality=jpg, optimize=True, progressive=True)
    print('Skrev', navn, ud.size)


gem(UD, 2200, 90, 88)
gem(UD + '-xl', XL, 86)

# Telefonens top og collagen: det gamle udsnit uden udtoning
stor = stor.crop((0, 0, 3600, stor.height))
for navn, bredde, webp, jpg in (('images/front-oer', 1600, 86, 85), ('images/front-oer-m', 800, 86, None)):
    lille = stor.resize((bredde, round(bredde * H / W)), Image.LANCZOS)
    lille.save(navn + '.webp', quality=webp, method=6)
    if jpg:
        lille.save(navn + '.jpg', quality=jpg, optimize=True, progressive=True)
    print('Skrev', navn, lille.size)
