import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";

function rodar(...args: string[]): string {
  return execFileSync("./bin/ara859", args, { encoding: "utf-8" });
}

test("CLI: version, demo, calcular no exemplo, grafico e dieline", () => {
  assert.match(rodar("--version"), /ara859-embalagens 1\.0\.0/);
  assert.match(rodar("demo"), /planificação: 103,0 × 35,0/);
  assert.match(rodar("calcular", "exemplo/caixa-demo.json"), /lote de 500: R\$ 1459,42/);
  assert.match(rodar("grafico"), /Custo por caixa/);
  assert.match(rodar("dieline", "exemplo/caixa-demo.json"), /dieline RSC/);
  assert.match(rodar("--help"), /mesa de expedição/);
});
