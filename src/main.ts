// main.ts — CLI do ARA 859 Embalagens.
//   bin/ara859 demo                    demonstração determinística
//   bin/ara859 calcular [caixa.json]   planificação, áreas e custo
//   bin/ara859 dieline [caixa.json] [saida.svg]
//   bin/ara859 grafico [arquivo]       custo unitário por lote (SVG)
//   bin/ara859 serve [--porta N]       mesa de expedição em 127.0.0.1:8590
//   bin/ara859 --help / --version
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { PEDIDO_DEMO, relatorioDemo } from "./demo.ts";
import { dielineSvg, pedidoDeJson, relatorio } from "./embalagem.ts";
import type { Pedido } from "./embalagem.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 859 · Embalagens ${VERSAO}
Caixas que protegem e vendem.

Planificação (dieline) SVG de caixa RSC por comprimento × largura × altura,
área de chapa e de impressão com sangria, aproveitamento na chapa e custo
de material/impressão/setup por lote — 100% local, zero dependências.

Uso:
  ./bin/ara859 demo                     demonstração com a caixa da lojinha
  ./bin/ara859 calcular                 relatório da caixa da demo
  ./bin/ara859 calcular caixa.json      relatório da sua caixa
  ./bin/ara859 dieline                  SVG da planificação da demo
  ./bin/ara859 dieline caixa.json faca.svg
  ./bin/ara859 grafico [arquivo.svg]    custo unitário por tamanho de lote
  ./bin/ara859 serve                    mesa de expedição em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara859 --version

Formato do pedido: veja exemplo/caixa-demo.json.
`;

function carregar(args: string[]): Pedido {
  const arquivo = args.find((a) => a.endsWith(".json"));
  if (!arquivo) return PEDIDO_DEMO;
  return pedidoDeJson(JSON.parse(readFileSync(arquivo, "utf-8")));
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara859-embalagens ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(relatorioDemo());
        return 0;
      case "calcular":
        process.stdout.write(relatorio(carregar(args)));
        return 0;
      case "dieline": {
        const svg = dielineSvg(carregar(args));
        const destino = args.find((a) => a.endsWith(".svg"));
        if (destino) {
          writeFileSync(destino, svg);
          console.log(`dieline gravado em ${destino}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "grafico": {
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, gerarGrafico());
          console.log(`gráfico gravado em ${destino}`);
        } else {
          process.stdout.write(gerarGrafico());
        }
        return 0;
      }
      case "serve":
      case "servir": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          console.error("erro: porta inválida");
          return 2;
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`erro: comando desconhecido "${comando}" — tente --help`);
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${(erro as Error).message}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
