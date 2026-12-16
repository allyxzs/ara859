// demo.ts — dados fictícios fixos (determinístico, offline).
import { calcular, relatorio } from "./embalagem.ts";
import type { Pedido } from "./embalagem.ts";

export const PEDIDO_DEMO: Pedido = {
  nome: "Caixa da lojinha de cerâmica",
  comprimentoCm: 30, larguraCm: 20, alturaCm: 15,
  abaColaCm: 3, sangriaMm: 3,
  material: "papelão micro-ondulado kraft",
  gramaturaGM2: 420, precoMaterialM2: 4.8, perdaPct: 8,
  impressaoUnitaria: 0.35, custoSetup: 350, quantidade: 500,
  chapaLarguraCm: 110, chapaAlturaCm: 80,
};

export function relatorioDemo(): string {
  const r = calcular(PEDIDO_DEMO);
  return [
    "ARA 859 · Embalagens — demonstração (dados fictícios fixos)",
    "Caixas que protegem e vendem, calculadas na sua máquina.",
    "",
    relatorio(PEDIDO_DEMO).trimEnd(),
    "",
    `Resumo: planificação de ${r.planificacaoLarguraCm}×${r.planificacaoAlturaCm} cm, ` +
      `${r.caixasPorChapa} por chapa, custo unitário calculado no lote de ${PEDIDO_DEMO.quantidade}.`,
    "Use `calcular exemplo/caixa-demo.json` ou abra a mesa de expedição com `serve`.",
    "",
  ].join("\n");
}
