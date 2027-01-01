// QA visual de 3 viewports (A94): as baselines versionadas de
// screenshot desktop, tablet e mobile precisam existir, ser PNG de
// verdade e ter tamanho plausivel; o gate-visual.mjs captura e compara
// pixel a pixel no CI, este teste trava a ausencia silenciosa da prova.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const viewports = [
  { rotulo: "desktop", largura: 1440, arquivos: ["baseline-desktop.png", "baseline-desktop-resultado.png"] },
  { rotulo: "tablet", largura: 768, arquivos: ["baseline-tablet.png", "baseline-tablet-resultado.png"] },
  { rotulo: "mobile", largura: 390, arquivos: ["baseline-celular.png", "baseline-celular-resultado.png"] },
];

for (const vp of viewports) {
  test(`screenshot baseline ${vp.rotulo} ${vp.largura}px presente e PNG valido`, () => {
    for (const nome of vp.arquivos) {
      const caminho = new URL(`./visual/${nome}`, import.meta.url);
      const bytes = readFileSync(caminho);
      assert.ok(statSync(caminho).size > 5000, `${nome} pequeno demais para ser captura real`);
      assert.deepEqual([...bytes.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], `${nome} nao e PNG`);
      // IHDR: largura da captura confere com o viewport declarado.
      const larguraPng = bytes.readUInt32BE(16);
      assert.ok(Math.abs(larguraPng - vp.largura) <= 2, `${nome} largura ${larguraPng} != ${vp.largura}`);
    }
  });
}
