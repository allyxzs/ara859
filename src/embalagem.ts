// embalagem.ts — núcleo do ARA 859 Embalagens.
// Planificação (dieline) de caixa tipo RSC/FEFCO 0201 (abas que se
// encontram no meio), área de chapa e de impressão com sangria,
// aproveitamento numa chapa padrão e custo de material por lote.
// Tudo em centímetros na entrada; áreas também em m². Sem rede.

export interface Pedido {
  nome: string;
  comprimentoCm: number; // L — frente/verso
  larguraCm: number;     // W — laterais; aba mede W/2
  alturaCm: number;      // H
  abaColaCm: number;
  sangriaMm: number;
  material: string;
  gramaturaGM2: number;
  precoMaterialM2: number;   // R$/m²
  perdaPct: number;          // refugo de corte, %
  impressaoUnitaria: number; // R$ por caixa
  custoSetup: number;        // faca/clichê, R$ uma vez
  quantidade: number;
  chapaLarguraCm: number;    // 0 = sem cálculo de chapa
  chapaAlturaCm: number;
}

export interface Painel {
  nome: string;
  x: number; y: number; largura: number; altura: number;
  tipo: "corpo" | "aba" | "cola";
}

export interface Resultado {
  planificacaoLarguraCm: number;
  planificacaoAlturaCm: number;
  abaCm: number;
  paineis: Painel[];
  areaChapaCm2: number;
  areaChapaM2: number;
  areaSuperficieCm2: number;
  areaImpressaoCm2: number;
  areaImpressaoComSangriaCm2: number;
  volumeLitros: number;
  pesoUnitarioG: number;
  pesoLoteKg: number;
  custoMaterialUnitario: number;
  custoSetupUnitario: number;
  custoUnitario: number;
  custoLote: number;
  caixasPorChapa: number;
  aproveitamentoChapaPct: number;
  avisos: string[];
}

function num(v: unknown, campo: string, padrao?: number): number {
  if (v === undefined && padrao !== undefined) return padrao;
  if (typeof v !== "number" || !Number.isFinite(v)) {
    throw new Error(`campo "${campo}" deve ser um número`);
  }
  return v;
}

export function pedidoDeJson(bruto: unknown): Pedido {
  if (typeof bruto !== "object" || bruto === null || Array.isArray(bruto)) {
    throw new Error("pedido deve ser um objeto JSON");
  }
  const o = bruto as Record<string, unknown>;
  const p: Pedido = {
    nome: typeof o.nome === "string" && o.nome.trim() ? o.nome.trim() : "Caixa sem nome",
    comprimentoCm: num(o.comprimentoCm, "comprimentoCm"),
    larguraCm: num(o.larguraCm, "larguraCm"),
    alturaCm: num(o.alturaCm, "alturaCm"),
    abaColaCm: num(o.abaColaCm, "abaColaCm", 3),
    sangriaMm: num(o.sangriaMm, "sangriaMm", 3),
    material: typeof o.material === "string" && o.material.trim() ? o.material.trim() : "papelão ondulado",
    gramaturaGM2: num(o.gramaturaGM2, "gramaturaGM2", 420),
    precoMaterialM2: num(o.precoMaterialM2, "precoMaterialM2", 0),
    perdaPct: num(o.perdaPct, "perdaPct", 8),
    impressaoUnitaria: num(o.impressaoUnitaria, "impressaoUnitaria", 0),
    custoSetup: num(o.custoSetup, "custoSetup", 0),
    quantidade: num(o.quantidade, "quantidade", 1),
    chapaLarguraCm: num(o.chapaLarguraCm, "chapaLarguraCm", 0),
    chapaAlturaCm: num(o.chapaAlturaCm, "chapaAlturaCm", 0),
  };
  validar(p);
  return p;
}

export function validar(p: Pedido): void {
  for (const [campo, v] of [
    ["comprimentoCm", p.comprimentoCm], ["larguraCm", p.larguraCm], ["alturaCm", p.alturaCm],
  ] as const) {
    if (v <= 0 || v > 300) throw new Error(`${campo} deve estar entre 0 e 300 cm`);
  }
  if (p.abaColaCm < 0 || p.abaColaCm > 10) throw new Error("abaColaCm deve estar entre 0 e 10 cm");
  if (p.sangriaMm < 0 || p.sangriaMm > 25) throw new Error("sangriaMm deve estar entre 0 e 25 mm");
  if (p.gramaturaGM2 <= 0) throw new Error("gramaturaGM2 deve ser positiva");
  if (p.precoMaterialM2 < 0 || p.impressaoUnitaria < 0 || p.custoSetup < 0) {
    throw new Error("preços e custos não podem ser negativos");
  }
  if (p.perdaPct < 0 || p.perdaPct > 90) throw new Error("perdaPct deve estar entre 0 e 90");
  if (!Number.isInteger(p.quantidade) || p.quantidade < 1) {
    throw new Error("quantidade deve ser um inteiro a partir de 1");
  }
  if ((p.chapaLarguraCm > 0) !== (p.chapaAlturaCm > 0)) {
    throw new Error("informe chapaLarguraCm e chapaAlturaCm juntas, ou nenhuma");
  }
}

const r2 = (v: number): number => Math.round(v * 100) / 100;

export function calcular(p: Pedido): Resultado {
  validar(p);
  const L = p.comprimentoCm, W = p.larguraCm, H = p.alturaCm;
  const aba = W / 2;
  const larguraTotal = p.abaColaCm + 2 * L + 2 * W;
  const alturaTotal = H + W; // aba de cima + corpo + aba de baixo

  const paineis: Painel[] = [];
  if (p.abaColaCm > 0) {
    paineis.push({ nome: "aba de cola", x: 0, y: aba, largura: p.abaColaCm, altura: H, tipo: "cola" });
  }
  const nomes = ["frente", "lateral", "verso", "lateral"];
  const larguras = [L, W, L, W];
  let x = p.abaColaCm;
  for (let i = 0; i < 4; i++) {
    paineis.push({ nome: `aba superior ${i + 1}`, x, y: 0, largura: larguras[i], altura: aba, tipo: "aba" });
    paineis.push({ nome: nomes[i], x, y: aba, largura: larguras[i], altura: H, tipo: "corpo" });
    paineis.push({ nome: `aba inferior ${i + 1}`, x, y: aba + H, largura: larguras[i], altura: aba, tipo: "aba" });
    x += larguras[i];
  }

  const areaChapaCm2 = larguraTotal * alturaTotal;
  const areaChapaM2 = areaChapaCm2 / 10000;
  const areaSuperficieCm2 = 2 * (L * W + L * H + W * H);
  // Impressão: frente + verso + topo fechado (as duas abas superiores L×W/2).
  const areaImpressaoCm2 = 2 * L * H + L * W;
  const s = p.sangriaMm / 10;
  const areaImpressaoComSangriaCm2 =
    2 * (L + 2 * s) * (H + 2 * s) + (L + 2 * s) * (W + 2 * s);

  const pesoUnitarioG = areaChapaM2 * p.gramaturaGM2;
  const custoMaterialUnitario = areaChapaM2 * (1 + p.perdaPct / 100) * p.precoMaterialM2;
  const custoSetupUnitario = p.custoSetup / p.quantidade;
  const custoUnitario = custoMaterialUnitario + p.impressaoUnitaria + custoSetupUnitario;
  const custoLote = p.custoSetup + p.quantidade * (custoMaterialUnitario + p.impressaoUnitaria);

  let caixasPorChapa = 0;
  let aproveitamentoChapaPct = 0;
  if (p.chapaLarguraCm > 0) {
    const reto = Math.floor(p.chapaLarguraCm / larguraTotal) * Math.floor(p.chapaAlturaCm / alturaTotal);
    const girado = Math.floor(p.chapaLarguraCm / alturaTotal) * Math.floor(p.chapaAlturaCm / larguraTotal);
    caixasPorChapa = Math.max(reto, girado);
    aproveitamentoChapaPct = caixasPorChapa * areaChapaCm2 / (p.chapaLarguraCm * p.chapaAlturaCm) * 100;
  }

  const avisos: string[] = [];
  if (p.sangriaMm < 3) avisos.push(`sangria de ${p.sangriaMm} mm é menor que os 3 mm usuais — arte pode ficar curta no corte`);
  if (H > L + W) avisos.push("altura maior que comprimento + largura: caixa alta e instável, confira o tombamento");
  if (p.abaColaCm === 0) avisos.push("sem aba de cola: a caixa precisará de fita ou grampos na emenda");
  if (p.chapaLarguraCm > 0 && caixasPorChapa === 0) {
    avisos.push(`a planificação (${fmt(larguraTotal)}×${fmt(alturaTotal)} cm) não cabe na chapa de ${fmt(p.chapaLarguraCm)}×${fmt(p.chapaAlturaCm)} cm`);
  }
  if (p.quantidade > 0 && custoSetupUnitario > custoMaterialUnitario + p.impressaoUnitaria && p.custoSetup > 0) {
    avisos.push("o setup pesa mais que material+impressão por caixa — lote pequeno para faca/clichê");
  }
  if (aproveitamentoChapaPct > 0 && aproveitamentoChapaPct < 60) {
    avisos.push(`aproveitamento da chapa de só ${fmt(aproveitamentoChapaPct)}% — tente outra medida de chapa`);
  }

  return {
    planificacaoLarguraCm: r2(larguraTotal),
    planificacaoAlturaCm: r2(alturaTotal),
    abaCm: r2(aba),
    paineis: paineis.map((q) => ({ ...q, x: r2(q.x), y: r2(q.y), largura: r2(q.largura), altura: r2(q.altura) })),
    areaChapaCm2: r2(areaChapaCm2),
    areaChapaM2: Math.round(areaChapaM2 * 10000) / 10000,
    areaSuperficieCm2: r2(areaSuperficieCm2),
    areaImpressaoCm2: r2(areaImpressaoCm2),
    areaImpressaoComSangriaCm2: r2(areaImpressaoComSangriaCm2),
    volumeLitros: r2(L * W * H / 1000),
    pesoUnitarioG: r2(pesoUnitarioG),
    pesoLoteKg: r2(pesoUnitarioG * p.quantidade / 1000),
    custoMaterialUnitario: r2(custoMaterialUnitario),
    custoSetupUnitario: r2(custoSetupUnitario),
    custoUnitario: r2(custoUnitario),
    custoLote: r2(custoLote),
    caixasPorChapa,
    aproveitamentoChapaPct: r2(aproveitamentoChapaPct),
    avisos,
  };
}

export function fmt(v: number, casas = 2): string {
  return v.toFixed(casas).replace(".", ",");
}
export function moeda(v: number): string {
  return `R$ ${fmt(v)}`;
}

function esc(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** SVG da planificação: corte cheio, vinco tracejado, sangria magenta. */
export function dielineSvg(p: Pedido): string {
  const r = calcular(p);
  const esc10 = 10; // 1 cm = 10 unidades (mm)
  const margem = 90;
  const W = Math.round(r.planificacaoLarguraCm * esc10) + margem * 2;
  const A = Math.round(r.planificacaoAlturaCm * esc10) + margem * 2 + 40;
  const X = (cm: number): number => Math.round(margem + cm * esc10);
  const Y = (cm: number): number => Math.round(margem + cm * esc10);
  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${A}" role="img" aria-label="Planificação de ${esc(p.nome)}">`);
  partes.push(`<rect width="${W}" height="${A}" fill="#f3e7d3"/>`);
  partes.push(`<text x="${margem}" y="42" font-family="sans-serif" font-size="30" font-weight="bold" fill="#4a3220">${esc(p.nome)} — dieline RSC</text>`);
  partes.push(`<text x="${margem}" y="70" font-family="monospace" font-size="19" fill="#7a5c3e">${fmt(p.comprimentoCm, 1)} × ${fmt(p.larguraCm, 1)} × ${fmt(p.alturaCm, 1)} cm · ${esc(p.material)} · sangria ${fmt(p.sangriaMm, 1)} mm</text>`);

  for (const q of r.paineis) {
    const cor = q.tipo === "corpo" ? "#d9b382" : q.tipo === "cola" ? "#b98d5f" : "#e6c99a";
    partes.push(`<rect x="${X(q.x)}" y="${Y(q.y)}" width="${Math.round(q.largura * esc10)}" height="${Math.round(q.altura * esc10)}" fill="${cor}" stroke="#5b3d22" stroke-width="2.5"/>`);
    if (q.tipo === "cola") {
      const cx = X(q.x + q.largura / 2), cy = Y(q.y + q.altura / 2);
      partes.push(`<text x="${cx}" y="${cy}" font-family="sans-serif" font-size="17" fill="#fff3df" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${cx} ${cy})">${esc(q.nome)}</text>`);
    } else if (q.largura >= 8 && q.altura >= 4) {
      partes.push(`<text x="${X(q.x + q.largura / 2)}" y="${Y(q.y + q.altura / 2)}" font-family="sans-serif" font-size="19" fill="#4a3220" text-anchor="middle" dominant-baseline="middle">${esc(q.nome)}</text>`);
    }
  }
  // Vincos: horizontais do corpo e verticais entre painéis.
  const aba = r.abaCm;
  for (const y of [aba, aba + p.alturaCm]) {
    partes.push(`<line x1="${X(0)}" y1="${Y(y)}" x2="${X(r.planificacaoLarguraCm)}" y2="${Y(y)}" stroke="#8a5a2b" stroke-width="2" stroke-dasharray="10 7"/>`);
  }
  let xv = p.abaColaCm;
  for (const larg of [p.comprimentoCm, p.larguraCm, p.comprimentoCm]) {
    xv += larg;
    partes.push(`<line x1="${X(xv)}" y1="${Y(aba)}" x2="${X(xv)}" y2="${Y(aba + p.alturaCm)}" stroke="#8a5a2b" stroke-width="2" stroke-dasharray="10 7"/>`);
  }
  // Sangria ao redor da frente (primeiro painel do corpo).
  const s = p.sangriaMm / 10;
  partes.push(`<rect x="${X(p.abaColaCm - s)}" y="${Y(aba - s)}" width="${Math.round((p.comprimentoCm + 2 * s) * esc10)}" height="${Math.round((p.alturaCm + 2 * s) * esc10)}" fill="none" stroke="#c2187a" stroke-width="2" stroke-dasharray="4 5"/>`);
  // Cotas gerais.
  const yCota = Y(r.planificacaoAlturaCm) + 42;
  partes.push(`<line x1="${X(0)}" y1="${yCota}" x2="${X(r.planificacaoLarguraCm)}" y2="${yCota}" stroke="#4a3220" stroke-width="2"/>`);
  partes.push(`<text x="${X(r.planificacaoLarguraCm / 2)}" y="${yCota + 30}" font-family="monospace" font-size="21" fill="#4a3220" text-anchor="middle">planificação ${fmt(r.planificacaoLarguraCm, 1)} × ${fmt(r.planificacaoAlturaCm, 1)} cm · aba ${fmt(aba, 1)} cm</text>`);
  partes.push(`<text x="${margem}" y="${A - 18}" font-family="sans-serif" font-size="17" fill="#7a5c3e">linha cheia = corte · tracejado marrom = vinco · pontilhado magenta = sangria</text>`);
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}

export function relatorio(p: Pedido): string {
  const r = calcular(p);
  const linhas = [
    `${p.nome} — caixa RSC ${fmt(p.comprimentoCm, 1)} × ${fmt(p.larguraCm, 1)} × ${fmt(p.alturaCm, 1)} cm (${p.material})`,
    `  planificação: ${fmt(r.planificacaoLarguraCm, 1)} × ${fmt(r.planificacaoAlturaCm, 1)} cm (aba ${fmt(r.abaCm, 1)} cm, cola ${fmt(p.abaColaCm, 1)} cm)`,
    `  área de chapa: ${fmt(r.areaChapaCm2, 0)} cm² (${fmt(r.areaChapaM2, 4)} m²) · superfície externa ${fmt(r.areaSuperficieCm2, 0)} cm²`,
    `  área de impressão: ${fmt(r.areaImpressaoCm2, 0)} cm² (com sangria de ${fmt(p.sangriaMm, 1)} mm: ${fmt(r.areaImpressaoComSangriaCm2, 0)} cm²)`,
    `  volume interno: ${fmt(r.volumeLitros, 1)} L · peso ${fmt(r.pesoUnitarioG, 0)} g/caixa (${fmt(r.pesoLoteKg, 1)} kg no lote)`,
  ];
  if (p.chapaLarguraCm > 0) {
    linhas.push(`  chapa ${fmt(p.chapaLarguraCm, 0)}×${fmt(p.chapaAlturaCm, 0)} cm: ${r.caixasPorChapa} caixa(s)/chapa, aproveitamento ${fmt(r.aproveitamentoChapaPct, 1)}%`);
  }
  linhas.push(
    `  custo: material ${moeda(r.custoMaterialUnitario)} + impressão ${moeda(p.impressaoUnitaria)} + setup ${moeda(r.custoSetupUnitario)} = ${moeda(r.custoUnitario)}/caixa`,
    `  lote de ${p.quantidade}: ${moeda(r.custoLote)}`,
  );
  for (const a of r.avisos) linhas.push(`  ⚠ ${a}`);
  return linhas.join("\n") + "\n";
}
