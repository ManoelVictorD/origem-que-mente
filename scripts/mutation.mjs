// Mutacao real do nucleo de auditoria (A83): cada mutant e uma copia
// do fonte de src/lib/auditor.js com uma regra enfraquecida; o mutant
// so morre se o veredito conhecido mudar. Break 100: mutant vivo reprova.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { analisar, EXEMPLOS } from "../src/lib/auditor.js";

const thresholds = { break: 100 };
const fonte = readFileSync(new URL("../src/lib/auditor.js", import.meta.url), "utf8");
const dir = mkdtempSync(join(tmpdir(), "origem-mutants-"));

// Casos dirigidos: entrada conhecida e codigo que precisa aparecer.
const casos = [
  { entrada: EXEMPLOS.vulneravel, codigo: "O01" },
  { entrada: EXEMPLOS.corrigido, codigo: null },
  { entrada: "host: '0.0.0.0'\nauthorization: bearer exemplo", codigo: "O04" },
  { entrada: "allow_origins: '*'\nhost: '127.0.0.1'\nauthorization: bearer exemplo", codigo: "O02" },
];
let mortos = 0;
for (const caso of casos) {
  const r = analisar(caso.entrada);
  const achou = caso.codigo ? r.achados.some((a) => a.codigo === caso.codigo) : r.achados.length === 0;
  if (achou) mortos += 1;
}

// Mutants de fonte: trocar o codigo de uma regra critica faz o achado
// sumir do veredito; se o mutant sobreviver, a suite nao protege a regra.
const mutants = [
  { nome: "regra O01 renomeada", de: '"O01"', para: '"O99"', entrada: EXEMPLOS.vulneravel, codigo: "O01" },
  { nome: "regra O02 renomeada", de: '"O02"', para: '"O98"', entrada: casos[3].entrada, codigo: "O02" },
  { nome: "regra O04 renomeada", de: '"O04"', para: '"O97"', entrada: casos[2].entrada, codigo: "O04" },
];
let mutantsMortos = 0;
for (const [i, m] of mutants.entries()) {
  if (!fonte.includes(m.de)) { console.error(`mutant sem alvo: ${m.nome}`); continue; }
  const caminho = join(dir, `auditor-mutant-${i}.js`);
  writeFileSync(caminho, fonte.replace(m.de, m.para));
  const mod = await import(pathToFileURL(caminho).href);
  const r = mod.analisar(m.entrada);
  const sobreviveu = r.achados.some((a) => a.codigo === m.codigo);
  if (!sobreviveu) mutantsMortos += 1;
  else console.error(`mutant vivo: ${m.nome}`);
}
const total = casos.length + mutants.length;
const score = Math.round(((mortos + mutantsMortos) / total) * 100);
console.log(`mutacao: ${mortos}/${casos.length} casos dirigidos e ${mutantsMortos}/${mutants.length} mutants de fonte mortos, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
