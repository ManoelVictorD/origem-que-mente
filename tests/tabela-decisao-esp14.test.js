// ESP-14: tabela de decisao da portaria do agente local.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analisar, EXEMPLOS } from "../src/lib/auditor.js";

describe("tabela de decisao: origem, token e host", () => {
  it("so origem, sem token: critica", () => {
    assert.equal(analisar(EXEMPLOS.vulneravel).classificacao, "critica");
  });
  it("token e origem exata, sem limite: media", () => {
    assert.equal(analisar(EXEMPLOS.parcial).classificacao, "media");
  });
  it("todas as camadas presentes: sem achados", () => {
    assert.equal(analisar(EXEMPLOS.corrigido).classificacao, "sem achados");
  });
  it("exposto na rede mesmo com token: critica", () => {
    const r = analisar("host: '0.0.0.0'\nauthorization: bearer token\nallow_origins: ['http://127.0.0.1:4317']\nallowed_hosts: ['127.0.0.1']\nrate_limit: 10");
    assert.equal(r.classificacao, "critica");
  });
});
