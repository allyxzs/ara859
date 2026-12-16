# ARA 859 · Embalagens

![Demonstração do ARA 859](assets/demo.gif)

![Logo do ARA 859](assets/logo.svg)

**Caixas que protegem e vendem.**

Agente local e privado, em TypeScript (Node 22+, zero dependências), que
calcula a **planificação (dieline)** de uma caixa tipo RSC/FEFCO 0201 a
partir de comprimento × largura × altura, a **área de impressão** com
sangria, o **aproveitamento da chapa** e o **custo de material** por caixa
e por lote — e desenha a faca em SVG. Nada sai da sua máquina: o servidor
escuta só em `127.0.0.1:8590`, sem CDN, sem telemetria, sem conta.

## O que faz

- **Dieline RSC**: painéis (frente, laterais, verso), abas superiores e
  inferiores de `largura/2` que se encontram no meio, aba de cola, linhas
  de corte cheias, vincos tracejados e sangria pontilhada em magenta,
  exportado como SVG com cotas.
- **Áreas**: área de chapa da planificação (cm² e m²), superfície externa
  e área de impressão (frente + verso + topo fechado), com e sem sangria.
- **Material e custo**: peso pela gramatura, custo de material com perda
  de corte, impressão por unidade e setup (faca/clichê) diluído na
  quantidade — custo por caixa e custo do lote.
- **Chapa padrão**: quantas planificações cabem numa chapa (reto ou
  girado) e o aproveitamento percentual.
- **Avisos práticos**: sangria menor que 3 mm, caixa alta e instável, sem
  aba de cola, planificação que não cabe na chapa, setup pesando demais
  em lote pequeno e aproveitamento baixo.
- **Mesa de expedição** na web: tampo de madeira, etiqueta de envio com o
  formulário, folha da planificação presa com fita adesiva, caixas kraft
  com os resultados e carimbo FRÁGIL.

## Exemplo real (saída da demonstração)

```console
$ ./bin/ara859 demo
ARA 859 · Embalagens — demonstração (dados fictícios fixos)
Caixas que protegem e vendem, calculadas na sua máquina.

Caixa da lojinha de cerâmica — caixa RSC 30,0 × 20,0 × 15,0 cm (papelão micro-ondulado kraft)
  planificação: 103,0 × 35,0 cm (aba 10,0 cm, cola 3,0 cm)
  área de chapa: 3605 cm² (0,3605 m²) · superfície externa 2700 cm²
  área de impressão: 1500 cm² (com sangria de 3,0 mm: 1585 cm²)
  volume interno: 9,0 L · peso 151 g/caixa (75,7 kg no lote)
  chapa 110×80 cm: 2 caixa(s)/chapa, aproveitamento 81,9%
  custo: material R$ 1,87 + impressão R$ 0,35 + setup R$ 0,70 = R$ 2,92/caixa
  lote de 500: R$ 1459,42
```

A conta, conferível na mão: planificação = `3 + 2·30 + 2·20 = 103 cm` de
largura por `15 + 20 = 35 cm` de altura; chapa de `0,3605 m²` a
R$ 4,80/m² com 8% de perda dá R$ 1,87 de material.

![Mesa de expedição do ARA 859](assets/print.png)

## Gráfico: o setup dilui no lote

![Custo unitário por tamanho de lote](assets/grafico.svg)

Gerado pelo próprio código (`./bin/ara859 grafico`), determinístico byte a
byte: a mesma caixa custa bem mais por unidade em 100 peças do que em
5.000, porque a faca/clichê é paga uma vez só.

## Como rodar

Requer Node 22.18+ (type stripping nativo) — sem `npm install`, sem build.

```console
./bin/ara859 demo                            # demonstração determinística
./bin/ara859 calcular exemplo/caixa-demo.json
./bin/ara859 dieline exemplo/caixa-demo.json faca.svg
./bin/ara859 grafico assets/grafico.svg
./bin/ara859 serve                           # http://127.0.0.1:8590/
./bin/ara859 --version
make test                                    # testes
make check                                   # testes + gráfico/demo/exemplo
```

O pedido é um JSON simples (veja `exemplo/caixa-demo.json`): medidas em
cm, `abaColaCm`, `sangriaMm`, `material`, `gramaturaGM2`,
`precoMaterialM2`, `perdaPct`, `impressaoUnitaria`, `custoSetup`,
`quantidade` e, opcionalmente, `chapaLarguraCm`/`chapaAlturaCm`. Só
comprimento, largura e altura são obrigatórios; o resto tem padrões
sensatos.

> **Ressalva honesta:** é uma estimativa de engenharia de embalagem para
> planejar e orçar. Antes de produzir o lote, confirme a faca, as
> tolerâncias do material e os preços com a sua gráfica/conversor —
> espessura do ondulado e sentido da onda mudam o encaixe real.

## API local

| Rota | O que devolve |
| --- | --- |
| `GET /` | mesa de expedição (página) |
| `GET /api/health` | `{"ok":true,"agente":"ara859","porta":8590}` |
| `GET /api/demo` | pedido, resultado, relatório e `dielineSvg` da demo |
| `GET /api/dieline.svg` | SVG da planificação da demo |
| `POST /api/calcular` | corpo = pedido JSON; devolve resultado, relatório e `dielineSvg` |

## Testes

```console
node --test tests/*.test.ts
```

Cobrem a geometria da planificação e as contas conferidas na mão, os
avisos, a validação de entrada, a demo e o gráfico determinísticos, a CLI
e o servidor (página, health, demo, POST, 400/404).

## Privacidade

Tudo roda na sua máquina: sem rede externa, sem CDN, sem telemetria e sem
conta. As medidas e os preços das suas caixas nunca saem daqui; o servidor
escuta apenas em `127.0.0.1`.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
