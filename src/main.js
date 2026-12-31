import { analisar, relatorioMarkdown, EXEMPLOS } from "./lib/auditor.js";

const $ = (id) => document.getElementById(id);
let ultimo = null;
function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url; a.download = nome; a.click();
  URL.revokeObjectURL(url);
}
function renderizar(resultado) {
  ultimo = resultado;
  const estado = $("estado");
  if (resultado.erro) {
    estado.textContent = resultado.erro;
    estado.className = "estado erro";
    $("resultado").hidden = true;
    $("vazio").hidden = false;
    return;
  }
  estado.textContent = "auditoria concluída: " + resultado.achados.length + " achado(s).";
  estado.className = "estado sucesso";
  $("vazio").hidden = true;
  $("resultado").hidden = false;
  $("nota").textContent = String(resultado.nota);
  $("classificacao").textContent = "Classificação: " + ({ critica: "crítica", alta: "alta", media: "média", "sem achados": "sem achados" }[resultado.classificacao] || resultado.classificacao) + ".";
  $("resumo").textContent = resultado.resumo.linhas + " linha(s), "
    + resultado.resumo.criticos + " crítico(s), " + resultado.resumo.altos
    + " alto(s), " + resultado.resumo.medios + " médio(s). Fonte: " + resultado.resumo.fonte + ".";
  $("cracha-veredito").textContent = resultado.achados.length === 0
    ? "token e origem exata: entrada conferida" : "sem token, sem entrada";
  const lista = $("achados");
  lista.replaceChildren();
  if (resultado.achados.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Nenhum achado nas regras desta auditoria. Prove com os testes adversários abaixo antes de publicar.";
    lista.append(li);
  }
  for (const achado of resultado.achados) {
    const li = document.createElement("li");
    li.className = achado.severidade;
    const titulo = document.createElement("strong");
    titulo.textContent = "[" + ({ critico: "crítico", alto: "alto", medio: "médio", baixo: "baixo" }[achado.severidade] || achado.severidade) + "] " + achado.codigo + " " + achado.titulo + " (" + achado.alvo + ")";
    const detalhe = document.createElement("span");
    detalhe.textContent = achado.detalhe;
    const correcao = document.createElement("span");
    correcao.textContent = "Correção: " + achado.correcao;
    li.append(titulo, detalhe, correcao);
    lista.append(li);
  }
  const corpo = $("matriz-corpo");
  corpo.replaceChildren();
  for (const linha of resultado.matriz) {
    const tr = document.createElement("tr");
    const td1 = document.createElement("td"); td1.textContent = linha.condicao;
    const td2 = document.createElement("td"); td2.textContent = linha.estado;
    tr.append(td1, td2); corpo.append(tr);
  }
  const roteiro = $("roteiro");
  roteiro.replaceChildren();
  for (const passo of resultado.roteiro) {
    const li = document.createElement("li"); li.textContent = passo; roteiro.append(li);
  }
}
function auditar() {
  const botao = $("auditar");
  botao.disabled = true;
  $("estado").setAttribute("aria-busy", "true");
  $("estado").textContent = "Auditando neste navegador...";
  try {
    renderizar(analisar($("entrada").value));
  } finally {
    botao.disabled = false;
    $("estado").setAttribute("aria-busy", "false");
  }
}
for (const botao of document.querySelectorAll("[data-exemplo]")) {
  botao.addEventListener("click", () => {
    $("entrada").value = EXEMPLOS[botao.dataset.exemplo] ?? "";
    auditar();
  });
}
$("auditar").addEventListener("click", auditar);
$("limpar").addEventListener("click", () => {
  $("entrada").value = "";
  ultimo = null;
  $("resultado").hidden = true;
  $("vazio").hidden = false;
  $("estado").textContent = "Pronto para auditar.";
  $("estado").className = "estado";
});
$("exportar-md").addEventListener("click", () => {
  if (!ultimo || ultimo.erro) { auditar(); if (!ultimo || ultimo.erro) return; }
  baixar("origem-que-mente-relatorio.md",
    relatorioMarkdown(ultimo, new Date().toISOString().slice(0, 10)),
    "text/markdown;charset=utf-8");
});
$("exportar-json").addEventListener("click", () => {
  if (!ultimo || ultimo.erro) { auditar(); if (!ultimo || ultimo.erro) return; }
  baixar("origem-que-mente.json", JSON.stringify(ultimo, null, 2) + "\n", "application/json");
});
$("entrada").value = EXEMPLOS.vulneravel;
auditar();
