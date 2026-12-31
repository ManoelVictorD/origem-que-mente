#!/usr/bin/env node
// CLI local: le configuracao ou trecho do agente local de arquivo ou
// da entrada padrao. Nenhuma rede, nenhuma execucao, nenhum agente
// contatado. Saida: 0 ok, 1 achado alto, 2 critico, 3 erro de entrada.
import { readFileSync } from "node:fs";
import { analisar, relatorioMarkdown } from "../src/lib/auditor.js";
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log([
    "Uso: origem-que-mente [arquivo] [--json] [--md] [--nota-minima N]",
    "",
    "Sem arquivo, le da entrada padrao. Cole configuracao ou trecho do",
    "servidor local, sem token de verdade.",
    "Saida: 0 ok, 1 achado alto, 2 achado critico, 3 erro de entrada.",
  ].join("\n"));
  process.exit(0);
}
const idxNota = args.indexOf("--nota-minima");
const notaMinima = idxNota >= 0 ? Number(args[idxNota + 1]) : null;
const arquivo = args.find((a) => !a.startsWith("--") && a !== String(notaMinima));
let entrada = "";
try {
  entrada = arquivo ? readFileSync(arquivo, "utf8") : readFileSync(0, "utf8");
} catch (erro) {
  console.error(`Erro ao ler a entrada: ${erro.message}`);
  process.exit(3);
}
const r = analisar(entrada);
if (r.erro) { console.error(r.erro); process.exit(3); }
if (args.includes("--json")) {
  console.log(JSON.stringify({ nota: r.nota, classificacao: r.classificacao,
    resumo: r.resumo, matriz: r.matriz, achados: r.achados, roteiro: r.roteiro }, null, 2));
} else if (args.includes("--md")) {
  process.stdout.write(relatorioMarkdown(r, new Date().toISOString().slice(0, 10)));
} else {
  console.log(`Nota ${r.nota}/100 (${r.classificacao})`);
  for (const a of r.achados) console.log(`[${a.severidade}] ${a.codigo} ${a.titulo} (${a.alvo})`);
  console.log("\nRoteiro:");
  r.roteiro.forEach((p, i) => console.log(`${i + 1}. ${p}`));
}
if (notaMinima !== null && Number.isFinite(notaMinima) && r.nota < notaMinima) process.exit(2);
if (r.achados.some((a) => a.severidade === "critico")) process.exit(2);
if (r.achados.some((a) => a.severidade === "alto")) process.exit(1);
process.exit(0);
