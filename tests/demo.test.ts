import assert from "node:assert/strict";
import test from "node:test";
import { relatorioDemo } from "../src/demo.ts";
import { gerarGrafico, QUANTIDADES } from "../src/grafico.ts";

test("demo determinística com os números da caixa da lojinha", () => {
  const a = relatorioDemo();
  assert.equal(a, relatorioDemo());
  for (const trecho of ["103,0 × 35,0", "0,3605 m²", "R$ 2,92/caixa", "lote de 500", "81,9%"]) {
    assert.ok(a.includes(trecho), `demo sem ${trecho}`);
  }
});

test("gráfico determinístico, custo cai com o lote", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.includes("Custo por caixa"));
  for (const q of QUANTIDADES) assert.ok(svg.includes(`${q} un.`));
  const custos = [...svg.matchAll(/R\$ ([\d,]+)/g)].map((m) => Number(m[1].replace(",", ".")));
  assert.equal(custos.length, QUANTIDADES.length);
  for (let i = 1; i < custos.length; i++) assert.ok(custos[i] < custos[i - 1]);
});
