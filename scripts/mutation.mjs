// Mutacao dirigida: cada caso precisa mudar o veredito conhecido.
import { analisar, EXEMPLOS } from "../src/lib/auditor.js";
const casos = [
  { entrada: EXEMPLOS.vulneravel, codigo: "O01" },
  { entrada: EXEMPLOS.corrigido, codigo: null },
  { entrada: "host: '0.0.0.0'\nauthorization: bearer token", codigo: "O04" },
  { entrada: "allow_origins: '*'\nhost: '127.0.0.1'\nauthorization: bearer token", codigo: "O02" },
];
let mortos = 0;
for (const caso of casos) {
  const r = analisar(caso.entrada);
  const achou = caso.codigo ? r.achados.some((a) => a.codigo === caso.codigo) : r.achados.length === 0;
  if (achou) mortos += 1;
}
const score = Math.round((mortos / casos.length) * 100);
console.log(`mutacao dirigida: ${mortos}/${casos.length} vereditos sensiveis a regra, score ${score} de break 100`);
process.exit(score >= 100 ? 0 : 1);
