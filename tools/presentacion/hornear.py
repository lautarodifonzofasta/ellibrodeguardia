"""Fondos fotográficos de la página de presentación, dibujados con el motor del reel «El libro».

  python3 hornear.py --build carpeta --pantallas carpeta --textos textos.json --salida ../../presentacion/libro

--build, --pantallas y --textos son los mismos de tools/reel-el-libro/render.py. Escribe los fondos en .webp y libro.json, con la
cámara y las curvas de las hojas que usa presentacion/libro.js para apoyar las páginas en el lugar exacto. Los fondos van en luz
lineal codificada (raíz cuarta) para que la página pueda sumar luces; el revelado final lo hace la placa de video del teléfono.
"""
import argparse, json, os, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'reel-el-libro'))
import base as B            # noqa: E402
import escena as X          # noqa: E402
import laminas as L         # noqa: E402
from base import HX, NC, PAPER, SCREEN  # noqa: E402

BLANCO = .8                 # cuánto refleja el papel de prueba con el que se mide la luz


class Horno(X.Escena):
    def __init__(self, *a):
        super().__init__(*a)
        self.negra = self.mat('negra', SCREEN, self.sube(L.mips(np.zeros((64, 32, 3), np.float32))))
        self.lisa = self.mat('lisa', PAPER, self.sube(L.mips(L.papel(np.repeat(np.repeat(np.uint8([[L.HUESO]]), 2532, 0), 1170, 1), 9, .5))))
        lum = L.papel(np.full((2532, 1170, 3), 255, np.uint8), 4, .8); self.prueba = self.mat('prueba', PAPER, self.sube(L.mips(np.clip(lum * BLANCO, 0, 1).astype(np.float32))))

    def estado(self, t0, t, plano): return self.fijo_

    def foto(self, st, W, H, S): self.fijo_ = st(S); return self.cuadro(0, W, H, S, 2)


def camara(S, W, H, k, t, el, az, roll, dist, sx, sy, ap, foco=(0, 0, 0)):
    """k: píxeles por unidad en el punto t. Devuelve la cámara del motor y la matriz (punto → píxel)."""
    fov = 2 * np.degrees(np.arctan(H / 2 / (k * dist))); u = np.ones(S); T = np.repeat(np.asarray(t, float)[None], S, 0); q = W / 1080
    c = dict(t=T, w=u * W / k, az=u * az, el=u * el, fov=u * fov, roll=u * roll, foco=np.repeat(np.asarray(foco, float)[None], S, 0), ap=u * ap, sx=sx / q, sy=sy / q)
    M = B.camara(B.orbita(T[:1], u[:1] * dist, az, el), T[:1], u[:1] * fov, W, H, roll=roll, shift=(sx, sy))[0]
    return c, M


def hoja(mat_f, mat_d, p, h, z, S): u = np.full(S, float(p)); return dict(f=mat_f, d=mat_d, plana=int(p <= 0), perfil=[B.perfil(u, h, z)] * 2)


def noche(E, S, luz, cam, pages, glow=3.0):
    u = np.ones(S)
    return dict(env='n', mesa=E.mMesaN, ventana=(-330, 400), spot=(-250, -20, 700), refk=1.0, reflejo=1, glow=glow, fade=1.0, escala=1 / 1500, mesa_puesta=True, pages=pages, cam=cam,
                luces=[((-560, 620, 1250), np.array([1.0, .90, .78]) * 1.45 * (luz - .1) / .9, 170), ((-1500, 1700, 2300), np.array([.42, .60, 1.0]) * (2.3 if luz < .5 else .5), 26, 74)],
                dome=lambda d: (np.array([.030, .034, .046]) * (.35 + .65 * d[:, 2:3]) + np.array([.05, .058, .08]) * B.smooth(.3, .9, d[:, 1:2])) * (.45 + .55 * luz))


def guarda(a, ruta, esc, q):
    """a: luz lineal 3 × H × W. Se guarda la raíz cuarta de a/esc: así lo oscuro no se llena de manchas al comprimir."""
    v = np.clip(a.transpose(1, 2, 0) / esc, 0, 1) ** .25; r = np.random.default_rng(1).uniform(-.5, .5, v.shape[:2] + (1,))
    cv2.imwrite(ruta, np.clip(v * 255 + r + .5, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); return os.path.getsize(ruta) // 1024


K, KD, W, H = 1.5, 2300, 3300, 2800        # píxeles por unidad en el lomo, distancia de la cámara y tamaño del original
SX, SY = 205 * K, 40 * K                    # el lomo no va en el medio: a la izquierda hace falta lugar para el título en escritorio
EL, AZ, ROLL, PILA = 74, 0, -3, 6.0         # inclinación, giro y alto de la pila de hojas ya leídas


def contorno_px(M, lado):
    """Borde de la hoja apoyada (lado 1: la pantalla; -1: la página de la izquierda), en píxeles del original."""
    s = np.concatenate([np.linspace(0, B.PR, 14), np.linspace(B.PR, B.PW - B.PR, 20)[1:-1], np.linspace(B.PW - B.PR, B.PW, 14)]); e = np.minimum(np.minimum(s, B.PW - s), B.PR)
    cap = 422 - (B.PR - np.sqrt(np.maximum(0, B.PR ** 2 - (B.PR - e) ** 2)))
    if lado > 0: x, z = HX + s, np.full_like(s, .3)
    else: xn, zn = B.perfil(np.array(1.0), PILA, .3); x, z = np.interp(s, B.SN, xn), np.interp(s, B.SN, zn)
    p = np.concatenate([np.column_stack([x, cap, z]), np.column_stack([x, -cap, z])[::-1]]); q = np.column_stack([p, np.ones(len(p))]) @ M[:12].reshape(3, 4).T
    return q[:, :2] / q[:, 2:]


def mascara(poli, W, H):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(poli * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m.astype(np.float32) / 255


def resplandor(E, a, conten, fuerza):
    """Lo que la pantalla prendida desparrama en la lente, sin la pantalla."""
    im = cv2.resize(conten.transpose(1, 2, 0), (W // 4, H // 4), interpolation=cv2.INTER_AREA); s = K / 1.25
    b = .55 * cv2.GaussianBlur(im, (0, 0), 6 * s) + .30 * cv2.GaussianBlur(im, (0, 0), 18 * s) + .15 * cv2.GaussianBlur(im, (0, 0), 46 * s)
    return a * (1 - fuerza) + fuerza * cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR).transpose(2, 0, 1)


def revelado(E, a, W, H, ruta, q=82, grano=.9, bloom=None):
    im = X.revela(E, a, W, H, 0, grain=grano, bloom=bloom); cv2.imwrite(ruta, im[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY if ruta.endswith('webp') else cv2.IMWRITE_JPEG_QUALITY, q]); print(os.path.basename(ruta), (H, W), os.path.getsize(ruta) // 1024, 'KB'); return im


def afin(M, x0, y0, z):
    """Vista cenital: lleva la hoja (390 × 844, y hacia abajo) a píxeles con una sola matriz de SVG."""
    P = M[:12].reshape(3, 4); f = lambda x, y: (lambda v: v[:2] / v[2])(P @ np.array([x0 + x, y0 - y, z, 1.0])); o, a, b = f(0, 0), f(390, 0), f(0, 844)
    return [round(float(v), 5) for v in (*((a - o) / 390), *((b - o) / 844), *o)]


def dia(E, S, cam, pages, din, t0=21.8):
    return dict(env='d', mesa=E.mMesaD, luces=[((-1150 + 9 * (t0 - 19), 1500 + 26 * (t0 - 19), 1750), np.array([1.0, .955, .87]) * 1.02, 30, 132, .30), ((-760, 900, 1500), np.array([1.0, .985, .955]) * .34, 330)], ventana=(-420, 900), spot=(0, 0, 6000), escala=1 / 900,
                sombra=(-60, 0, 900), dome=lambda d: np.array([.385, .40, .42]) * (.55 + .45 * d[:, 2:3]), amb=(.05, .049, .047), pages=pages, din=din, cam=cam, mesa_puesta=True)


def hacer_rcp(E, A, F):
    """El teléfono visto de arriba, con la pantalla apagada: encima va el video del Asistente de RCP."""
    W1, H1, k = 1280, 2000, 2.3; c = lambda S: camara(S, W1, H1, k, (0, 0, 0), 89.95, 0, 6, 2600, 0, 190, 3)
    a = E.foto(lambda S: noche(E, S, 1.0, c(S)[0], [hoja(E.negra, E.D[2], 0, 0, .3, S)]), W1, H1, A.tomas); revelado(E, a, W1, H1, os.path.join(A.salida, 'rcp.webp'), 80, .5, .02); return dict(w=W1, h=H1, m=afin(c(1)[1], -195, 422, .3))


def largos(d, L0=172.0):
    """Señaladores salidos del todo: en el reel asoman un poco menos y la página les tapa la última letra."""
    v, t = d; n = v.shape[1] // 9; q = v.reshape(len(v), n, 9, 8); ln = np.abs(q[:, :, -1:, 0] - q[:, :, :1, 0]); q[..., 0] = q[:, :, :1, 0] + (q[..., 0] - q[:, :, :1, 0]) * (L0 / ln); q[..., 6] = np.linspace(0, 1, 9); return v, t


def hacer_manana(E, A, F):
    """De día y abierto en la última hoja, en blanco: el texto lo escribe la página."""
    W1, H1, k = 2400, 1500, 1.36; c = lambda S: camara(S, W1, H1, k, (HX, 0, 0), 89.95, 0, 2.5, 2600, 0, -10, 2)
    def st(S):
        u = np.ones(S); pr = [B.perfil(u, 14, 1.4, .8)] * 2; ts = u * 18.6
        return dia(E, S, c(S)[0], [dict(f=E.mTapa, d=E.lisa, plana=0, perfil=pr), hoja(E.lisa, E.lisa, 0, 0, .3, S)], largos(E.senaladores(ts, pr)))
    a = E.foto(st, W1, H1, A.tomas); revelado(E, a, W1, H1, os.path.join(A.salida, 'manana.webp'), 82, .5)
    x, z = B.perfil(np.array(1.0), 14, 1.4, .8); return dict(w=W1, h=H1, izq=afin(c(1)[1], float(x[-1]), 422, float(z[-6])), der=afin(c(1)[1], -195, 422, .3))


def hacer_mano(E, A, F):
    """«Y continuará…», letra por letra y con las mismas diferencias que en el reel: [trazo SVG, grosor, x izquierda, x derecha]."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.boundsPen import BoundsPen
    from fontTools.misc.transform import Transform
    E.mano(); out = []; mano = E._mano
    for tx, x, y, s, sx in E.RENGLONES:
        if tx == '_':
            u = np.linspace(0, 1, 22); px = x + s * u; py = y - 13 * u - 9 * np.sin(np.pi * u) + 1.2 * np.sin(u * 23); w = 4.1 * np.minimum(1, .55 + 2.2 * u) * np.minimum(1, .28 + 3.4 * (1 - u))
            q = np.concatenate([np.column_stack([px, py - w]), np.column_stack([px, py + w])[::-1]]); out.append(['M' + 'L'.join('%.1f %.1f' % tuple(v) for v in q) + 'Z', 0, round(x), round(x + s)]); continue
        r = np.random.default_rng(sum(map(ord, tx))); k = s / mano.upm; base_ = Transform().translate(x, y).rotate(-.045)
        for name, gx, gy, _ in mano.shape(tx, s)[0]:
            t = base_.translate(gx * sx + r.normal(0, .5), gy + r.normal(0, 1.5)).rotate(r.normal(0, .035)); q = 1 + r.normal(0, .035); t = t.scale(k * q * sx * (1 + r.normal(0, .03)), -k * q)
            pen = SVGPathPen(mano.gs, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.')); mano.gs[name].draw(TransformPen(pen, t)); bp = BoundsPen(mano.gs); mano.gs[name].draw(TransformPen(bp, t))
            if pen.getCommands(): out.append([pen.getCommands(), round(max(.01, 5.6 - .031 * s), 1), round(bp.bounds[0] - 3), round(bp.bounds[2] + 3)])
    json.dump(out, open(os.path.join(A.salida, 'mano.json'), 'w'), separators=(',', ':'), ensure_ascii=False); print('mano.json', len(out), 'trazos'); return len(out)


def hacer_tarjeta(E, A, F):
    """Imagen que muestran WhatsApp e Instagram cuando alguien manda el enlace."""
    W1, H1, k = 1200, 630, .8; c = lambda S: camara(S, W1, H1, k, (150, -10, 0), 58, -14, -7, 1900, 300, 6, 5)[0]
    def st(S):
        u = np.ones(S); pr = [B.perfil(u * 0, 14, 1.4, .8)] * 2; return dia(E, S, c(S), [dict(f=E.mTapa, d=E.lisa, plana=1, perfil=pr)], E.senaladores(u * 18.6, pr), 18.6)
    a = E.foto(st, W1, H1, 256); im = X.revela(E, a, W1, H1, 0, grain=.6); L_ = L.Lienzo((0, 0, 0), W1, H1, 1); L_.c.set_operator(0); L_.c.paint(); L_.c.set_operator(2)
    ink = np.zeros((H1, W1, 3), np.float32); al = np.zeros((H1, W1, 1), np.float32)
    for tx, y, s, col in (('Lo que', 226, 150, L.TINTA), ('tu guardia', 356, 150, L.TINTA), ('necesita.', 486, 150, L.TINTA)):
        q = L.Lienzo((0, 0, 0), W1, H1, 1); E.E.bebas.draw(q.c, tx.upper(), 64, y, s, 'l'); q.fill((255, 255, 255)); m = q.rgb8()[..., :1].astype(np.float32) / 255; ink = ink * (1 - m) + np.array(col, np.float32) * m; al = np.maximum(al, m)
    im = np.clip(im * (1 - al * .94) + ink * al * .94, 0, 255).astype(np.uint8); f = os.path.join(A.salida, 'tarjeta.jpg'); cv2.imwrite(f, im[..., ::-1], [1, 88]); print('tarjeta.jpg', os.path.getsize(f) // 1024, 'KB'); return dict(w=W1, h=H1)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, required=True) for k in ('build', 'pantallas', 'textos', 'salida')]
    ap.add_argument('--tomas', type=int, default=224); ap.add_argument('--calidad', type=int, default=84); ap.add_argument('--solo', default='noche,rcp,manana,tarjeta,mano'); A = ap.parse_args(); os.makedirs(A.salida, exist_ok=True)
    E = Horno(A.build, A.pantallas, A.textos); F, S = E.names, A.tomas; solo = A.solo.split(',')
    lugar = {k: g(E, A, F) for k, g in (('rcp', hacer_rcp), ('manana', hacer_manana), ('tarjeta', hacer_tarjeta), ('mano', hacer_mano)) if k in solo}
    if lugar:
        f = os.path.join(A.salida, 'fotos.json'); antes = json.load(open(f)) if os.path.exists(f) else {}; json.dump({**antes, **lugar}, open(f, 'w')); print(lugar)
    if 'noche' not in solo: sys.exit()
    cam = lambda S: camara(S, W, H, K, (HX, 0, 0), EL, AZ, ROLL, KD, SX, SY, 4)[0]; M = camara(1, W, H, K, (HX, 0, 0), EL, AZ, ROLL, KD, SX, SY, 4)[1]
    der, izq = mascara(contorno_px(M, 1), W, H), mascara(contorno_px(M, -1), W, H)
    foto = lambda luz, pg: E.foto(lambda S: noche(E, S, luz, cam(S), pg(S)), W, H, S)
    neg, dengue = E.negra, E.F[2]
    a = foto(.10, lambda S: [hoja(neg, E.D[0], 0, 0, .3, S)]); la = foto(.10, lambda S: [hoja(F['llamada'], E.D[0], 0, 0, .3, S)])
    b = foto(1.0, lambda S: [hoja(neg, E.D[0], 0, 0, .3, S)])
    c = foto(1.0, lambda S: [hoja(neg, E.prueba, 1, PILA, .3, S), hoja(neg, E.D[2], 0, 0, .3, S)])
    p = lambda S: [dict(hoja(neg, E.prueba, 1, PILA, .3, S), e=1), hoja(dengue, E.D[2], 0, 0, .3, S)]; lc = foto(1.0, p)
    c = c * (1 - izq) + lc * izq                                                              # la página recibe la luz de la pantalla de al lado
    a = resplandor(E, a, la, .10); b = resplandor(E, b, lc * der + b * (1 - der), .08); c = resplandor(E, c, lc * (1 - izq) + c * izq * .5, .08)
    px = lambda x: (x - HX) * K + W / 2 + SX; esc = dict(a=.35, b=.9, c=1.15); fondos = {}
    # celular: recorte vertical; escritorio: todo el ancho
    cortes = dict(cel=(int(px(-700)), 60, int(1140 * K), H - 160, 1.0), pc=(0, 330, W, 2150, .8))
    for nom, (x0, y0, w, h, r) in cortes.items():
        for k, im in (('a', a), ('b', b), ('c', c)):
            q = im[:, y0:y0 + h, x0:x0 + w]
            if r != 1: q = cv2.resize(q.transpose(1, 2, 0), None, fx=r, fy=r, interpolation=cv2.INTER_AREA).transpose(2, 0, 1)
            kb = guarda(q, os.path.join(A.salida, f'noche-{nom}-{k}.webp'), esc[k], A.calidad); print(nom, k, q.shape[1:], kb, 'KB', 'máx', round(float(q.max()), 2))
        fondos[nom] = [x0, y0, w, h]
    r4 = lambda v: [round(float(x), 5) for x in np.ravel(v)]
    json.dump(dict(M=[float(f'{x:.7g}') for x in M[:12]], fondos=fondos, esc=esc, blanco=BLANCO, sn=r4(B.SN), apoyo=r4(B.apoyo_h(PILA)), hx=HX, tz=B.TZ, pr=B.PR, emi=E.mats[E.F[2]][3]), open(os.path.join(A.salida, 'libro.json'), 'w'), separators=(',', ':'))
    print('emi', E.mats[E.F[2]][3], 'llamada', E.mats[F['llamada']][3])
