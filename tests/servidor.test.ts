import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    servidor.close();
  }
}

test("página é a mesa de expedição com etiqueta e carimbo", async () => {
  await comServidor(async (base) => {
    const resp = await fetch(base + "/");
    assert.equal(resp.status, 200);
    const html = await resp.text();
    for (const trecho of ["mesa de expedição", "ETIQUETA DE ENVIO", "FRÁGIL", "fita", "/api/calcular"]) {
      assert.ok(html.includes(trecho), `página sem ${trecho}`);
    }
    assert.equal(resp.headers.get("cache-control"), "no-store");
    assert.ok(!html.includes("https://cdn"));
  });
});

test("health exato e demo JSON", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(base + "/api/health")).json();
    assert.deepEqual(health, { ok: true, agente: "ara859", porta: 8590 });
    const demo = (await (await fetch(base + "/api/demo")).json()) as {
      resultado: { custoUnitario: number; planificacaoLarguraCm: number };
      dielineSvg: string;
    };
    assert.equal(demo.resultado.custoUnitario, 2.92);
    assert.equal(demo.resultado.planificacaoLarguraCm, 103);
    assert.ok(demo.dielineSvg.includes("<svg"));
    const svg = await (await fetch(base + "/api/dieline.svg")).text();
    assert.ok(svg.includes("dieline RSC"));
  });
});

test("POST /api/calcular calcula caixa enviada; erro vira 400 e resto 404", async () => {
  await comServidor(async (base) => {
    const resp = await fetch(base + "/api/calcular", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nome: "Caixinha", comprimentoCm: 10, larguraCm: 10, alturaCm: 10, quantidade: 100 }),
    });
    assert.equal(resp.status, 200);
    const dados = (await resp.json()) as { resultado: { planificacaoLarguraCm: number; volumeLitros: number } };
    assert.equal(dados.resultado.planificacaoLarguraCm, 43);
    assert.equal(dados.resultado.volumeLitros, 1);
    const ruim = await fetch(base + "/api/calcular", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ comprimentoCm: -1, larguraCm: 10, alturaCm: 10 }),
    });
    assert.equal(ruim.status, 400);
    assert.equal((await fetch(base + "/nada")).status, 404);
  });
});
