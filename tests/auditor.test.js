import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  analisar, relatorioMarkdown, origemExataValida, tokenAceitavel,
  hostLocalValido, FONTE_CASO, EXEMPLOS,
} from "../src/lib/auditor.js";

test("exemplo vulneravel do caso gera criticos e nota baixa", () => {
  const r = analisar(EXEMPLOS.vulneravel);
  assert.equal(r.classificacao, "critica");
  assert.ok(r.achados.some((a) => a.codigo === "O01"));
  assert.ok(r.achados.some((a) => a.codigo === "O03"));
  assert.ok(r.achados.some((a) => a.codigo === "O06"));
  assert.ok(r.nota < 50);
});
test("exemplo corrigido passa sem achados", () => {
  const r = analisar(EXEMPLOS.corrigido);
  assert.equal(r.achados.length, 0);
  assert.equal(r.nota, 100);
  assert.equal(r.classificacao, "sem achados");
});
test("exemplo parcial ainda cobra limite e registro", () => {
  const r = analisar(EXEMPLOS.parcial);
  assert.ok(r.achados.some((a) => a.codigo === "O10"));
  assert.ok(!r.achados.some((a) => a.codigo === "O01"));
});
test("origem coringa e exposicao de rede sao criticos", () => {
  const r = analisar("host: '0.0.0.0'\nallow_origins: '*'\nauthorization: bearer token");
  assert.ok(r.achados.some((a) => a.codigo === "O02"));
  assert.ok(r.achados.some((a) => a.codigo === "O04"));
});
test("websocket sem token e token na URL sao apontados", () => {
  const r = analisar("const ws = new WebSocket('ws://127.0.0.1:4317/canal?token=abc');");
  assert.ok(r.achados.some((a) => a.codigo === "O08"));
});
test("entrada vazia e gigante falham alto", () => {
  assert.match(analisar("").erro, /erro de entrada/);
  assert.match(analisar("x".repeat(1024 * 1024 + 1)).erro, /1 MB/);
});
test("origem exata, token e host validados sem frouxidao", () => {
  assert.equal(origemExataValida("http://127.0.0.1:4317", ["http://127.0.0.1:4317"]), true);
  assert.equal(origemExataValida("http://127.0.0.1:4317.atacante.test", ["http://127.0.0.1:4317"]), false);
  assert.equal(origemExataValida("null", ["http://127.0.0.1:4317"]), false);
  assert.equal(tokenAceitavel("a".repeat(32)), true);
  assert.equal(tokenAceitavel("curto"), false);
  assert.equal(hostLocalValido("127.0.0.1:4317", 4317), true);
  assert.equal(hostLocalValido("atacante.test:4317", 4317), false);
});
test("matriz declara o que o texto nao diz", () => {
  const r = analisar(EXEMPLOS.vulneravel);
  assert.equal(r.matriz.length, 5);
  assert.ok(r.matriz.some((l) => l.estado === "não declarado"));
});
test("relatorio com fonte, achados e roteiro", () => {
  const md = relatorioMarkdown(analisar(EXEMPLOS.vulneravel), "2026-12-31");
  assert.match(md, /CVE-2026-160695/);
  assert.match(md, /O01/);
  assert.match(md, /nenhum agente real foi contatado/);
});
test("fonte datada e sem travessao no nucleo", () => {
  assert.equal(FONTE_CASO.dataPublicacao, "2026-12-28");
  for (const f of ["src/lib/auditor.js", "src/main.js"]) {
    assert.ok(!readFileSync(f, "utf8").includes("\u2014"), f);
  }
});
