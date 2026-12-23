#!/usr/bin/env python3
"""Laver luftfotoet til forsidens top på pc: images/front-oer-pc.jpg/.webp og den store -xl til skarpe skærme.
Laver også telefonens udgaver af samme foto: images/front-oer.jpg/.webp og front-oer-m.webp.

Fotoet er Folketidendes større udgave, skåret til samme udsnit (3600 x 2489). Den ligger ikke i repoet, for så ville den
ligge offentligt på siden, men i projektets filer: luftfoto-kvalitet/kilde/luftfoto-stor.jpg.
Masken til udtoningen regnes stadig på den gamle images/hero-luftfoto-oer.jpg, så overgangen er præcis den samme.

Fotoet slutter lige vest for Askø, og på pc står teksten i havet til venstre for øen.
Derfor tones fotoets venstre side ud i de farver, havet tegnes videre med i styles.css (--kv):
land (Askø og havnen) holdes skarpt, det lyse lavvand følger kysten et stykke (smalt ved
vestspidsen, bredere mod øst), og resten af vandet glider ud over ca. en tredjedel af bredden.

Kør fra repo-roden:  python3 forside-top/luftfoto_pc.py luftfoto-stor.jpg     (kræver numpy, scipy og Pillow)
Ændres KV her, skal --kv i styles.css ("Forsidens top på pc") ændres til det samme.
"""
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


def gem(navn, bredde, webp, jpg=None):
    h = round(bredde * H / W)
    foto = np.asarray(stor.resize((bredde, h), Image.LANCZOS)).astype(np.float32)
    m = np.asarray(Image.fromarray(alfa).resize((bredde, h), Image.BICUBIC)).clip(0, 1)[..., None]
    hav = np.stack([np.interp(np.linspace(0, H - 1, h), np.arange(H), kv[:, c]) for c in range(3)], 1).astype(np.float32)
    ud = Image.fromarray((hav[:, None, :] * (1 - m) + foto * m).round().clip(0, 255).astype(np.uint8))
    ud.save(navn + '.webp', quality=webp, method=6)
    if jpg:
        ud.save(navn + '.jpg', quality=jpg, optimize=True, progressive=True)
    print('Skrev', navn, ud.size)


gem(UD, 2200, 90, 88)
gem(UD + '-xl', XL, 86)

# Telefonens top og collagen: hele fotoet uden udtoning
for navn, bredde, webp, jpg in (('images/front-oer', 1600, 86, 85), ('images/front-oer-m', 800, 86, None)):
    lille = stor.resize((bredde, round(bredde * H / W)), Image.LANCZOS)
    lille.save(navn + '.webp', quality=webp, method=6)
    if jpg:
        lille.save(navn + '.jpg', quality=jpg, optimize=True, progressive=True)
    print('Skrev', navn, lille.size)
