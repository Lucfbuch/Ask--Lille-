# Finder øernes træer, hække og hegn i et højdekort over trækroner (Meta og World Resources Institute, "High Resolution Canopy Height Maps", CC BY 4.0,
# ca. 0,7 m pr. punkt på vores breddegrad, hentet fra AWS Open Data). Skriver traer.json: [x, z, højde i meter, kronens bredde i meter] pr. træ, i kortets meter.
# Kør: pip install rasterio, og så python3 traer.py   (data.py lægger filen ind i data.json)
import json, math, os
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
import numpy as np, rasterio
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds
HER = os.path.dirname(os.path.abspath(__file__)); URL = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/120210020.tif'
LAT0, LON0 = 54.898, 11.494; kx = math.cos(math.radians(LAT0)) * 111320; kz = 110574; R = 6378137
with rasterio.open(URL) as s:
    w = from_bounds(*transform_bounds('EPSG:4326', s.crs, 11.44, 54.876, 11.535, 54.92), transform=s.transform).round_offsets().round_lengths(); a = s.read(1, window=w).astype(np.float32); t = s.window_transform(w)
def px(x, z): return (R * math.radians(x / kx + LON0) - t[2]) / t[0], (R * math.log(math.tan(math.pi / 4 + math.radians(LAT0 - z / kz) / 2)) - t[5]) / t[4]
def xz(c, r): return (math.degrees((t[2] + c * t[0]) / R) - LON0) * kx, (LAT0 - math.degrees(2 * math.atan(math.exp((t[5] + r * t[4]) / R)) - math.pi / 2)) * kz
M = t[0] * math.cos(math.radians(LAT0)) # meter pr. punkt
d = json.load(open(os.path.join(HER, 'data.json')))
# Husene bruges til at se, om højdekortet ligger forskudt: træer skal ikke stå inde i husene.
from PIL import Image, ImageDraw
def maske(ringe, flyt=(0, 0)):
    im = Image.new('L', (a.shape[1], a.shape[0])); g = ImageDraw.Draw(im)
    for r in ringe: g.polygon([px(q[0] + flyt[0], q[1] + flyt[1]) for q in r], fill=1)
    return np.asarray(im, bool)
huse = [b['r'] for b in d['bygninger']]
if __name__ == '__main__':
    bedst = min(((a[maske(huse, (dx, dz))].mean(), dx, dz) for dx in range(-9, 10, 3) for dz in range(-9, 10, 3)))
    bedst = min(((a[maske(huse, (bedst[1] + dx, bedst[2] + dz))].mean(), bedst[1] + dx, bedst[2] + dz) for dx in (-2, -1, 0, 1, 2) for dz in (-2, -1, 0, 1, 2)))
    print('kronehøjde i husene: uden flytning %.2f, bedst %.2f ved flytning' % (a[maske(huse)].mean(), bedst[0]), bedst[1:])
    fx, fz = bedst[1:] # højdekortet ligger (fx, fz) forskudt i forhold til husene; træerne flyttes tilbage
    h = a.copy(); h[maske(huse, (fx, fz))] = 0
    # Det højeste punkt bliver et træ, kronen under det slettes, og så videre nedad.
    ud = []; yy, xx = np.nonzero(h >= 2); orden = np.argsort(-h[yy, xx], kind='stable')
    for i in orden:
        y, x = yy[i], xx[i]; v = a[y, x]
        if h[y, x] < 2: continue
        kr = 1.1 + 0.27 * v; n = int(math.ceil(kr * 1.55 / M)); y0, y1, x0, x1 = max(0, y - n), y + n + 1, max(0, x - n), x + n + 1
        Y, X = np.ogrid[y0 - y:min(y1, h.shape[0]) - y, x0 - x:min(x1, h.shape[1]) - x]; h[y0:y1, x0:x1][(Y * Y + X * X) * M * M <= (kr * 1.55) ** 2] = 0
        X_, Z_ = xz(x + .5, y + .5); ud.append([round((X_ - fx) * 2) / 2, round((Z_ - fz) * 2) / 2, int(v), round(kr * 2, 1)])
    # Pakket: træerne står i felter på 128 m; i hvert felt fylder et træ tre tal: x og z i halve meter inden for feltet og højden i meter.
    felter = {}
    for x, z, v, _ in ud: felter.setdefault((int(x // 128), int(z // 128)), []).append((int((x % 128) * 2), int((z % 128) * 2), min(31, v)))
    TEGN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
    def pak(q): n = q[0] << 13 | q[1] << 5 | q[2]; n |= 0; return TEGN[n >> 18 & 63] + TEGN[n >> 12 & 63] + TEGN[n >> 6 & 63] + TEGN[n & 63]
    json.dump([[k[0], k[1], ''.join(map(pak, sorted(v)))] for k, v in sorted(felter.items())], open(os.path.join(HER, 'traer.json'), 'w'), separators=(',', ':')); print('træer og buske:', len(ud), 'over 5 m:', sum(u[2] >= 5 for u in ud), 'over 10 m:', sum(u[2] >= 10 for u in ud))
    for navn, f in {'Lilleø': lambda u: u[1] < -800, 'Askø by': lambda u: -400 < u[0] < 330 and -400 < u[1] < 420, 'sommerhuse': lambda u: 330 < u[0] < 900 and 380 < u[1] < 1250, 'Lindholm': lambda u: u[0] < -2000}.items(): print(navn, sum(map(f, ud)))
