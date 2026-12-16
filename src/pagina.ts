// pagina.ts — mesa de expedição: tampo de madeira, caixas kraft empilhadas,
// fita adesiva translúcida, etiqueta de envio com o formulário e carimbo.
// Sem CDN, sem fonte externa; tudo inline.
export const PAGINA_HTML = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 859 · Embalagens — mesa de expedição</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Verdana,Geneva,sans-serif;color:#3d2812;
background:repeating-linear-gradient(0deg,#8a5f36 0 118px,#7d552f 118px 122px)}
header{padding:18px 26px 4px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
h1{margin:0;font-size:30px;letter-spacing:.5px;color:#fff7e8;text-shadow:2px 2px 0 #5b3d22}
.sub{color:#ffe9c4;margin:4px 0 0}.porto{font-family:monospace;color:#ffe9c4}
.mesa{display:grid;grid-template-columns:340px 1fr 300px;gap:20px;padding:18px 26px 30px;align-items:start}
@media(max-width:1050px){.mesa{grid-template-columns:1fr}}
.etiqueta{background:#fffdf4;border:2px dashed #8a5a2b;border-radius:4px;padding:16px 18px;position:relative;
box-shadow:4px 6px 0 rgba(60,35,10,.35)}
.etiqueta::before{content:"ETIQUETA DE ENVIO";position:absolute;top:-11px;left:14px;background:#b5541e;color:#fff;
font-size:11px;letter-spacing:2px;padding:3px 9px}
label{display:block;font-size:12px;letter-spacing:1px;margin:11px 0 3px;color:#7a5c3e}
input,select{width:100%;padding:8px;border:1.5px solid #b98d5f;border-radius:3px;background:#fff;font-size:15px}
.linha{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.linha2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
button{margin-top:16px;width:100%;padding:12px;background:#b5541e;color:#fff;border:0;border-radius:3px;
font-size:16px;font-weight:bold;cursor:pointer;box-shadow:0 3px 0 #7c3510}
button:active{transform:translateY(2px);box-shadow:none}
.folha{background:#f3e7d3;padding:14px;position:relative;box-shadow:5px 7px 0 rgba(60,35,10,.35)}
.fita{position:absolute;width:150px;height:34px;background:rgba(232,220,192,.72);
border-left:2px dashed rgba(122,92,62,.5);border-right:2px dashed rgba(122,92,62,.5);z-index:2}
.fita.a{top:-14px;left:36px;transform:rotate(-5deg)}.fita.b{top:-14px;right:36px;transform:rotate(4deg)}
.folha svg{width:100%;height:auto;display:block}
.pilha{display:flex;flex-direction:column;gap:14px}
.caixa{background:#cfa06b;border:2.5px solid #8a5a2b;position:relative;padding:16px;min-height:118px;
box-shadow:4px 5px 0 rgba(60,35,10,.3)}
.caixa::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:34px;margin-left:-17px;
background:rgba(232,220,192,.68);border-left:2px dashed rgba(122,92,62,.45);border-right:2px dashed rgba(122,92,62,.45)}
.caixa h2{margin:0 0 8px;font-size:15px;letter-spacing:1px}
.caixa .valor{font-family:monospace;font-size:21px;font-weight:bold}
.caixa p{margin:5px 0;font-size:13px}
.carimbo{display:inline-block;border:3.5px solid #a52a1e;color:#a52a1e;font-weight:bold;letter-spacing:3px;
padding:5px 12px;transform:rotate(-7deg);border-radius:4px;opacity:.88}
#avisos{color:#8a2b12;font-size:13px;padding-left:18px}
#erro{color:#a52a1e;font-weight:bold}
</style></head><body>
<header><div><h1>ARA 859 · Embalagens</h1>
<p class="sub">Mesa de expedição — caixas que protegem e vendem.</p></div>
<div class="porto">127.0.0.1:8590 · tudo local</div></header>
<main class="mesa">
<section class="etiqueta" aria-label="medidas da caixa">
<label>Nome da caixa<input id="nome" value="Caixa da lojinha de cerâmica"></label>
<div class="linha">
<label>Compr. cm<input id="comprimentoCm" type="number" value="30" min="1" step="0.5"></label>
<label>Largura cm<input id="larguraCm" type="number" value="20" min="1" step="0.5"></label>
<label>Altura cm<input id="alturaCm" type="number" value="15" min="1" step="0.5"></label></div>
<div class="linha2">
<label>Quantidade<input id="quantidade" type="number" value="500" min="1" step="1"></label>
<label>Sangria mm<input id="sangriaMm" type="number" value="3" min="0" step="0.5"></label></div>
<label>Material<input id="material" value="papelão micro-ondulado kraft"></label>
<div class="linha2">
<label>Material R$/m²<input id="precoMaterialM2" type="number" value="4.8" min="0" step="0.1"></label>
<label>Gramatura g/m²<input id="gramaturaGM2" type="number" value="420" min="1"></label></div>
<div class="linha2">
<label>Impressão R$/un.<input id="impressaoUnitaria" type="number" value="0.35" min="0" step="0.05"></label>
<label>Setup R$<input id="custoSetup" type="number" value="350" min="0" step="10"></label></div>
<div class="linha2">
<label>Chapa larg. cm<input id="chapaLarguraCm" type="number" value="110" min="0"></label>
<label>Chapa alt. cm<input id="chapaAlturaCm" type="number" value="80" min="0"></label></div>
<button id="calcular">Fechar a caixa e calcular</button>
<p id="erro" role="alert"></p>
</section>
<section class="folha" aria-label="planificação">
<div class="fita a"></div><div class="fita b"></div>
<div id="dieline">Carregando a planificação da mesa…</div>
</section>
<aside class="pilha">
<div class="caixa"><h2>PLANIFICAÇÃO</h2><div class="valor" id="planif">—</div>
<p id="areas">—</p><p id="chapa">—</p></div>
<div class="caixa"><h2>CUSTO</h2><div class="valor" id="custo">—</div>
<p id="lote">—</p><p id="peso">—</p></div>
<div class="caixa"><span class="carimbo">FRÁGIL</span>
<ul id="avisos"></ul><p>Confira a faca com a gráfica antes de produzir o lote.</p></div>
</aside></main>
<script>
const campos=["nome","material"];
const numeros=["comprimentoCm","larguraCm","alturaCm","quantidade","sangriaMm",
"precoMaterialM2","gramaturaGM2","impressaoUnitaria","custoSetup","chapaLarguraCm","chapaAlturaCm"];
const br=(v,c)=>Number(v).toFixed(c===undefined?2:c).replace(".",",");
async function calcular(){
  const pedido={abaColaCm:3,perdaPct:8};
  for(const id of campos)pedido[id]=document.getElementById(id).value;
  for(const id of numeros)pedido[id]=Number(document.getElementById(id).value);
  document.getElementById("erro").textContent="";
  try{
    const resp=await fetch("/api/calcular",{method:"POST",
      headers:{"content-type":"application/json"},body:JSON.stringify(pedido)});
    const d=await resp.json();
    if(!resp.ok)throw new Error(d.erro||"erro no cálculo");
    const r=d.resultado;
    document.getElementById("dieline").innerHTML=d.dielineSvg;
    document.getElementById("planif").textContent=
      br(r.planificacaoLarguraCm,1)+" × "+br(r.planificacaoAlturaCm,1)+" cm";
    document.getElementById("areas").textContent="chapa "+br(r.areaChapaM2,4)+
      " m² · impressão "+br(r.areaImpressaoCm2,0)+" cm² (sangria "+br(r.areaImpressaoComSangriaCm2,0)+" cm²)";
    document.getElementById("chapa").textContent=r.caixasPorChapa?
      r.caixasPorChapa+" por chapa · aproveitamento "+br(r.aproveitamentoChapaPct,1)+"%":"sem chapa informada";
    document.getElementById("custo").textContent="R$ "+br(r.custoUnitario)+" / caixa";
    document.getElementById("lote").textContent="lote: R$ "+br(r.custoLote);
    document.getElementById("peso").textContent=br(r.pesoUnitarioG,0)+" g/caixa · "+br(r.volumeLitros,1)+" L";
    document.getElementById("avisos").innerHTML=r.avisos.map(a=>"<li>"+a+"</li>").join("");
  }catch(e){document.getElementById("erro").textContent=e.message;}
}
document.getElementById("calcular").addEventListener("click",calcular);
for(const id of numeros)document.getElementById(id).addEventListener("change",calcular);
calcular();
</script></body></html>
`;
