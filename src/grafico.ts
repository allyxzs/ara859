// grafico.ts — SVG determinístico: custo unitário conforme o lote cresce
// (o setup da faca/clichê dilui). Gerado pelo próprio código.
import { calcular, fmt } from "./embalagem.ts";
import { PEDIDO_DEMO } from "./demo.ts";

export const QUANTIDADES = [100, 250, 500, 1000, 2500, 5000];

export function gerarGrafico(): string {
  const custos = QUANTIDADES.map((q) => calcular({ ...PEDIDO_DEMO, quantidade: q }).custoUnitario);
  const max = Math.max(...custos);
  const L = 860, A = 460, base = 390, topo = 90;
  const larguraBarra = 92, passo = 128, x0 = 70;
  const p: string[] = [];
  p.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" role="img" aria-label="Custo unitário por tamanho de lote">`);
  p.push(`<rect width="${L}" height="${A}" fill="#f3e7d3"/>`);
  p.push(`<text x="40" y="44" font-family="sans-serif" font-size="27" font-weight="bold" fill="#4a3220">Custo por caixa conforme o lote</text>`);
  p.push(`<text x="40" y="70" font-family="sans-serif" font-size="17" fill="#7a5c3e">${PEDIDO_DEMO.nome} · setup diluído na quantidade</text>`);
  p.push(`<line x1="40" y1="${base}" x2="${L - 30}" y2="${base}" stroke="#5b3d22" stroke-width="2.5"/>`);
  custos.forEach((c, i) => {
    const h = Math.round((c / max) * (base - topo));
    const x = x0 + i * passo;
    const destaque = QUANTIDADES[i] === PEDIDO_DEMO.quantidade;
    p.push(`<rect x="${x}" y="${base - h}" width="${larguraBarra}" height="${h}" fill="${destaque ? "#b5541e" : "#d9b382"}" stroke="#5b3d22" stroke-width="2"/>`);
    // fita adesiva no topo da barra-caixa
    p.push(`<rect x="${x + larguraBarra / 2 - 9}" y="${base - h}" width="18" height="${Math.min(h, 46)}" fill="#e8dcc0" opacity="0.75"/>`);
    p.push(`<text x="${x + larguraBarra / 2}" y="${base - h - 10}" font-family="monospace" font-size="18" fill="#4a3220" text-anchor="middle">R$ ${fmt(c)}</text>`);
    p.push(`<text x="${x + larguraBarra / 2}" y="${base + 26}" font-family="sans-serif" font-size="17" fill="#4a3220" text-anchor="middle">${QUANTIDADES[i]} un.</text>`);
  });
  p.push(`<text x="40" y="${A - 14}" font-family="sans-serif" font-size="15" fill="#7a5c3e">barra destacada = lote da demonstração (${PEDIDO_DEMO.quantidade} caixas)</text>`);
  p.push("</svg>");
  return p.join("\n") + "\n";
}
