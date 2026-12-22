"""Páginas del libro de la portada: las pantallas de la app y los títulos en trazos.

  python3 paginas.py --pantallas carpeta --textos textos.json --salida ../../presentacion/libro

--pantallas sale de tools/reel-el-libro/capturas.mjs (390 × 844 a escala 3) y --textos de tools/reel-el-libro/letras.py.
"""
import argparse, json, os, re, sys
import cv2

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'reel-el-libro'))
import laminas as L  # noqa: E402

ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, required=True) for k in ('pantallas', 'textos', 'salida')]; A = ap.parse_args()
P = os.path.join(A.salida, 'p'); os.makedirs(P, exist_ok=True); tot = 0
T = json.load(open(A.textos)); E = L.Estudio(A.textos)


def web(img, nombre, q=76):
    f = os.path.join(P, nombre + '.webp'); cv2.imwrite(f, cv2.resize(img, (585, 1266), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q]); return os.path.getsize(f)


tot += web(E.llamada()[..., ::-1], 'llamada', 88)
for i in ['home'] + [p['id'] for p in T['pages']]: tot += web(cv2.imread(os.path.join(A.pantallas, i + '.png')), i)
corto = lambda d: re.sub(r'(?<=[MLQCZ ,])-?\d+\.\d+', lambda m: ('%.1f' % float(m[0])).rstrip('0').rstrip('.'), d)
json.dump([dict(id=p['id'], n=p['n'], d=corto(''.join(l['d'] for l in p['lines']))) for p in T['pages']], open(os.path.join(A.salida, 'carteles.json'), 'w'), separators=(',', ':'))
print(len(T['pages']) + 2, 'pantallas', tot // 1024, 'KB ·', os.path.getsize(os.path.join(A.salida, 'carteles.json')) // 1024, 'KB de títulos')
