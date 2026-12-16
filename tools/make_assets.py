#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (900x520) a partir da saída REAL
de `./bin/ara859 demo` — medidas, custo e aproveitamento desenhados são os
que o programa imprime, parseados na hora. Cena: mesa de expedição de
madeira, caixa kraft com fita adesiva, etiqueta, carimbo FRÁGIL e a folha
da planificação presa com fita. No GIF a fita fecha a caixa e o carimbo cai."""
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 900, 520
FD = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tam):
    return ImageFont.truetype(FD + nome, tam)


SANS = lambda t: fonte("DejaVuSans.ttf", t)            # noqa: E731
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)     # noqa: E731
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)        # noqa: E731
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)  # noqa: E731


def ler_demo():
    saida = subprocess.run([str(RAIZ / "bin" / "ara859"), "demo"],
                           capture_output=True, text=True, check=True, cwd=RAIZ).stdout
    caixa = re.search(r"caixa RSC ([\d,]+) × ([\d,]+) × ([\d,]+) cm", saida)
    planif = re.search(r"planificação: ([\d,]+) × ([\d,]+) cm", saida)
    custo = re.search(r"= R\$ ([\d,]+)/caixa", saida)
    lote = re.search(r"lote de (\d+): R\$ ([\d,]+)", saida)
    chapa = re.search(r"(\d+) caixa\(s\)/chapa, aproveitamento ([\d,]+)%", saida)
    if not all([caixa, planif, custo, lote, chapa]):
        sys.exit("demo inesperada: não consegui parsear medidas/custo/chapa")
    return {"caixa": caixa.groups(), "planif": planif.groups(), "custo": custo.group(1),
            "qtd": lote.group(1), "lote": lote.group(2),
            "por_chapa": chapa.group(1), "aprov": chapa.group(2)}


def caixa_kraft(d, x0, y0, x1, y1, fita=1.0):
    d.rectangle([x0, y0, x1, y1], fill=(207, 160, 107), outline=(122, 80, 40), width=3)
    d.line([(x0, y0 + 26), (x1, y0 + 26)], fill=(150, 105, 58), width=2)  # vinco da aba
    cx = (x0 + x1) // 2
    d.rectangle([cx - 17, y0, cx + 17, y1], fill=(232, 220, 192, 175))
    d.line([(cx - 17, y0), (cx - 17, y1)], fill=(150, 125, 90), width=2)
    d.line([(cx + 17, y0), (cx + 17, y1)], fill=(150, 125, 90), width=2)
    if fita > 0:  # fita horizontal que fecha, cresce com o progresso
        xf = x0 + int((x1 - x0) * fita)
        d.rectangle([x0, y0 + 8, xf, y0 + 42], fill=(238, 228, 200, 190))
        d.rectangle([xf - 8, y0 + 8, xf, y0 + 42], fill=(210, 195, 160, 220))


def cena(dados, progresso=1.0):
    img = Image.new("RGB", (L, A), (138, 95, 54))
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(0, A, 118):  # tábuas da mesa
        d.line([(0, y), (L, y)], fill=(110, 72, 38), width=4)
        for x in range(30, L, 210):
            d.ellipse([x, y + 52, x + 9, y + 61], fill=(96, 62, 32))
    d.text((36, 22), "ARA 859 — Embalagens", font=SANS_B(28), fill=(255, 247, 232))
    d.text((864, 32), "mesa de expedição · 127.0.0.1:8590", font=MONO(13),
           fill=(255, 233, 196), anchor="ra")

    # caixa principal com etiqueta
    caixa_kraft(d, 60, 150, 430, 420, fita=min(1.0, progresso * 1.4))
    c = dados["caixa"]
    d.rectangle([96, 252, 332, 356], fill=(255, 253, 244), outline=(138, 90, 43), width=2)
    d.rectangle([96, 252, 332, 276], fill=(181, 84, 30))
    d.text((106, 256), "ETIQUETA DE ENVIO", font=SANS_B(12), fill=(255, 255, 255))
    d.text((106, 288), "Caixa da lojinha", font=SANS_B(16), fill=(61, 40, 18))
    d.text((106, 312), f"{c[0]} × {c[1]} × {c[2]} cm", font=MONO(15), fill=(61, 40, 18))
    d.text((106, 334), f"R$ {dados['custo']}/caixa · lote {dados['qtd']}", font=MONO_B(14),
           fill=(181, 84, 30))
    # carimbo FRÁGIL (cai no fim do GIF)
    if progresso > 0.55:
        carimbo = Image.new("RGBA", (190, 56), (0, 0, 0, 0))
        dc = ImageDraw.Draw(carimbo)
        dc.rounded_rectangle([3, 3, 187, 53], 6, outline=(165, 42, 30, 230), width=5)
        dc.text((95, 28), "FRÁGIL", font=SANS_B(30), fill=(165, 42, 30, 230), anchor="mm")
        img.paste(carimbo.rotate(7, expand=True), (268, 352), carimbo.rotate(7, expand=True))
        d = ImageDraw.Draw(img, "RGBA")

    # folha da planificação presa com fita
    d.rectangle([486, 104, 864, 392], fill=(243, 231, 211), outline=(150, 115, 75), width=2)
    for fx, rot in [(520, -4), (790, 3)]:
        fita = Image.new("RGBA", (110, 30), (232, 220, 192, 185))
        img.paste(fita.rotate(rot, expand=True), (fx, 88), fita.rotate(rot, expand=True))
    d = ImageDraw.Draw(img, "RGBA")
    d.text((510, 122), "PLANIFICAÇÃO (DIELINE)", font=SANS_B(15), fill=(74, 50, 32))
    # painéis: cola | frente | lateral | verso | lateral, abas em cima/baixo
    larguras = [16, 92, 62, 92, 62]
    x = 510
    for i, w in enumerate(larguras):
        d.rectangle([x, 160, x + w, 196], fill=(230, 201, 154), outline=(91, 61, 34), width=2)
        d.rectangle([x, 196, x + w, 292], fill=(217, 179, 130) if i else (185, 141, 95),
                    outline=(91, 61, 34), width=2)
        d.rectangle([x, 292, x + w, 328], fill=(230, 201, 154), outline=(91, 61, 34), width=2)
        x += w
    d.rectangle([522, 190, 624, 298], outline=(194, 24, 122), width=2)  # sangria
    p = dados["planif"]
    d.text((510, 342), f"{p[0]} × {p[1]} cm · {dados['por_chapa']}/chapa · {dados['aprov']}%",
           font=MONO_B(16), fill=(74, 50, 32))
    d.text((510, 366), "corte cheio · vinco tracejado · sangria magenta",
           font=SANS(13), fill=(122, 92, 62))

    # pilha de caixas menores + régua
    caixa_kraft(d, 640, 420, 864, 492, fita=1.0)
    d.text((652, 448), f"lote {dados['qtd']}: R$ {dados['lote']}", font=MONO_B(16),
           fill=(61, 40, 18))
    d.rectangle([60, 446, 430, 478], fill=(226, 199, 140), outline=(150, 115, 75), width=2)
    for i in range(0, 37):
        x = 70 + i * 10
        d.line([(x, 446), (x, 446 + (16 if i % 5 == 0 else 9))], fill=(110, 80, 45), width=2)
    return img


def main():
    dados = ler_demo()
    destino = RAIZ / "assets"
    destino.mkdir(exist_ok=True)
    cena(dados, 1.0).save(destino / "print.png")
    quadros = [cena(dados, i / 17) for i in range(18)]
    quadros += [quadros[-1]] * 6
    quadros[0].save(destino / "demo.gif", save_all=True, append_images=quadros[1:],
                    duration=110, loop=0)
    print(f"print.png e demo.gif gerados ({L}x{A}, {len(quadros)} quadros)")


if __name__ == "__main__":
    main()
