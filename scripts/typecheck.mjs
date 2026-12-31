// Contrato de tipos do nucleo, executavel e sem dependencia.
import { analisar, origemExataValida, tokenAceitavel, hostLocalValido,
  FONTE_CASO, relatorioMarkdown, EXEMPLOS } from "../src/lib/auditor.js";
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };
const ehTexto = (v) => typeof v === "string";
const ehNumero = (v) => typeof v === "number" && Number.isFinite(v);
ok(ehTexto(FONTE_CASO.fonte) && FONTE_CASO.dataPublicacao === "2026-12-28",
  "FONTE_CASO com fonte e data declaradas");
ok(origemExataValida("http://127.0.0.1:4317", ["http://127.0.0.1:4317"])
  && tokenAceitavel("a".repeat(32)) && hostLocalValido("localhost:4317", 4317),
  "origem exata, token e host devolvem o contrato esperado");
const casos = [EXEMPLOS.vulneravel, EXEMPLOS.parcial, EXEMPLOS.corrigido, "", "{quebrado", "host: '0.0.0.0'"];
for (const [indice, entrada] of casos.entries()) {
  const r = analisar(entrada);
  ok(r !== null && typeof r === "object", `caso ${indice}: resultado e objeto`);
  ok(Array.isArray(r.achados) && Array.isArray(r.itens), `caso ${indice}: achados e itens sao listas`);
  ok((ehNumero(r.nota) && r.nota >= 0 && r.nota <= 100) || (r.nota === null && ehTexto(r.erro)),
    `caso ${indice}: nota entre 0 e 100 ou nula com erro textual`);
  ok(r.achados.every((a) => ehTexto(a.codigo) && ehTexto(a.severidade)
    && ehTexto(a.titulo) && ehTexto(a.detalhe) && ehTexto(a.alvo)),
  `caso ${indice}: cada achado tem campos textuais`);
  if (!r.erro) {
    const md = relatorioMarkdown(r, "2026-12-31");
    ok(ehTexto(md) && md.length > 0, `caso ${indice}: relatorio Markdown textual`);
  }
}
console.log(falhas ? `typecheck: ${falhas} falha(s) de contrato` : "typecheck: contrato de tipos do nucleo verde");
process.exit(falhas ? 1 : 0);
