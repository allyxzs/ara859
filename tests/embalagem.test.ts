import assert from "node:assert/strict";
import test from "node:test";
import { calcular, dielineSvg, pedidoDeJson, relatorio } from "../src/embalagem.ts";
import { PEDIDO_DEMO } from "../src/demo.ts";

test("planificação RSC da demo: 103×35, aba de 10, 13 painéis", () => {
  const r = calcular(PEDIDO_DEMO);
  assert.equal(r.planificacaoLarguraCm, 103);
  assert.equal(r.planificacaoAlturaCm, 35);
  assert.equal(r.abaCm, 10);
  assert.equal(r.paineis.length, 13);
  assert.equal(r.paineis[0].nome, "aba de cola");
  const frente = r.paineis.find((p) => p.nome === "frente");
  assert.deepEqual([frente?.x, frente?.y, frente?.largura, frente?.altura], [3, 10, 30, 15]);
});

test("áreas, volume e peso conferem na mão", () => {
  const r = calcular(PEDIDO_DEMO);
  assert.equal(r.areaChapaCm2, 3605);
  assert.equal(r.areaChapaM2, 0.3605);
  assert.equal(r.areaSuperficieCm2, 2700);
  assert.equal(r.areaImpressaoCm2, 1500);
  assert.equal(r.areaImpressaoComSangriaCm2, 1585.08);
  assert.equal(r.volumeLitros, 9);
  assert.equal(r.pesoUnitarioG, 151.41);
  assert.equal(r.pesoLoteKg, 75.71);
});

test("custo com perda, impressão e setup diluído", () => {
  const r = calcular(PEDIDO_DEMO);
  assert.equal(r.custoMaterialUnitario, 1.87);
  assert.equal(r.custoSetupUnitario, 0.7);
  assert.equal(r.custoUnitario, 2.92);
  assert.equal(r.custoLote, 1459.42);
  assert.equal(r.caixasPorChapa, 2);
  assert.equal(r.aproveitamentoChapaPct, 81.93);
  assert.deepEqual(r.avisos, []);
});

test("avisos: sangria curta, chapa pequena, sem cola, lote pequeno", () => {
  const r = calcular({
    ...PEDIDO_DEMO, sangriaMm: 1, abaColaCm: 0, quantidade: 10,
    chapaLarguraCm: 50, chapaAlturaCm: 40,
  });
  assert.ok(r.avisos.some((a) => a.includes("sangria")));
  assert.ok(r.avisos.some((a) => a.includes("não cabe na chapa")));
  assert.ok(r.avisos.some((a) => a.includes("sem aba de cola")));
  assert.ok(r.avisos.some((a) => a.includes("setup pesa")));
});

test("validação rejeita medidas e quantidade inválidas", () => {
  assert.throws(() => pedidoDeJson({ comprimentoCm: 0, larguraCm: 10, alturaCm: 10 }), /comprimentoCm/);
  assert.throws(() => pedidoDeJson({ comprimentoCm: 10, larguraCm: 10, alturaCm: 10, quantidade: 1.5 }), /quantidade/);
  assert.throws(() => pedidoDeJson({ larguraCm: 10, alturaCm: 10 }), /comprimentoCm/);
  assert.throws(() => pedidoDeJson("caixa"), /objeto JSON/);
  const minimo = pedidoDeJson({ comprimentoCm: 10, larguraCm: 10, alturaCm: 10 });
  assert.equal(minimo.abaColaCm, 3);
  assert.equal(calcular(minimo).planificacaoLarguraCm, 43);
});

test("dieline SVG tem corte, vinco, sangria e é determinístico", () => {
  const svg = dielineSvg(PEDIDO_DEMO);
  assert.equal(svg, dielineSvg(PEDIDO_DEMO));
  for (const trecho of ["dieline RSC", "frente", "verso", "aba de cola", "sangria", "103,0 × 35,0"]) {
    assert.ok(svg.includes(trecho), `svg sem ${trecho}`);
  }
  assert.match(relatorio(PEDIDO_DEMO), /R\$ 2,92\/caixa/);
});
