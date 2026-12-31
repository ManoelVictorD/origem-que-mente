// Fuzz deterministico: entradas hostis nao quebram a auditoria.
import { analisar } from "../src/lib/auditor.js";
let semente = 20261231;
const rnd = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const pedacos = ["{", "}", "origin", "127.0.0.1", "0.0.0.0", "token", "*", "null",
  "websocket", "GET /executar", "includes", "allowed_hosts", "rate_limit",
  "\u0000", "${X}", "authorization", "localhost", "host", ":", ",", "[", "]"];
for (let i = 0; i < 3000; i += 1) {
  const entrada = Array.from({ length: 1 + Math.floor(rnd() * 24) },
    () => pedacos[Math.floor(rnd() * pedacos.length)]).join(" ");
  const r = analisar(entrada);
  if (typeof r.classificacao !== "string") throw new Error(`saida invalida na iteracao ${i}`);
  if (r.nota !== null && (r.nota < 0 || r.nota > 100)) throw new Error(`nota fora da faixa: ${r.nota}`);
}
console.log("fuzz: 3000 entradas hostis sem quebra");
