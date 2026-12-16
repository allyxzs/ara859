// servidor.ts — HTTP local do ARA 859, só em 127.0.0.1:8590.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { PEDIDO_DEMO } from "./demo.ts";
import { calcular, dielineSvg, pedidoDeJson, relatorio } from "./embalagem.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 8590;
const LIMITE = 512 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const b = pedaco as Buffer;
    total += b.length;
    if (total > LIMITE) throw new Error("corpo da requisição grande demais");
    pedacos.push(b);
  }
  return JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res).catch((erro: Error) => json(res, 400, { ok: false, erro: erro.message }));
  });
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const caminho = url.pathname;
  if (caminho === "/" && req.method === "GET") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
    });
    res.end(PAGINA_HTML);
    return;
  }
  if (caminho === "/api/health" && req.method === "GET") {
    json(res, 200, { ok: true, agente: "ara859", porta: PORTA_PADRAO });
    return;
  }
  if (caminho === "/api/demo" && req.method === "GET") {
    json(res, 200, {
      pedido: PEDIDO_DEMO,
      resultado: calcular(PEDIDO_DEMO),
      relatorio: relatorio(PEDIDO_DEMO),
      dielineSvg: dielineSvg(PEDIDO_DEMO),
    });
    return;
  }
  if (caminho === "/api/dieline.svg" && req.method === "GET") {
    const svg = dielineSvg(PEDIDO_DEMO);
    res.writeHead(200, {
      "content-type": "image/svg+xml; charset=utf-8",
      "content-length": Buffer.byteLength(svg),
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    res.end(svg);
    return;
  }
  if (caminho === "/api/calcular" && req.method === "POST") {
    const pedido = pedidoDeJson(await lerJson(req));
    json(res, 200, {
      pedido,
      resultado: calcular(pedido),
      relatorio: relatorio(pedido),
      dielineSvg: dielineSvg(pedido),
    });
    return;
  }
  json(res, 404, { ok: false, erro: "rota não encontrada nesta mesa de expedição" });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 859 · Embalagens — mesa de expedição em http://127.0.0.1:${porta}/`);
  });
  return servidor;
}
