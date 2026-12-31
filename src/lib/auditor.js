// Origem que Mente: auditor local de configuração de agente em
// 127.0.0.1. Le texto colado (código, configuração ou descrição) e
// aponta quando a proteção confia so no cabeçalho Origin, que quem
// chama pode forjar fora do navegador e que página web indevida pode
// satisfazer quando a checagem aceita origem errada. Nada e executado,
// nenhuma rede e chamada e nenhum agente real e contatado.

export const FONTE_CASO = Object.freeze({
  titulo: "CVE-2026-160695: API local de agente confiando so na origem",
  fonte: "Registro do CVE-2026-160695, publicado em 28/12/2026",
  dataPublicacao: "2026-12-28",
  verificadoEm: "2026-12-31",
  validadeDias: 180,
  resumo:
    "API local de agente em 127.0.0.1 sem autenticação confiava so na checagem de Origin, que aceitava origem indevida; página web passa a chamar o agente local como se fosse a interface legítima.",
});

const REGRAS = [
  { codigo: "O01", severidade: "critico", peso: 34,
    titulo: "Proteção so pela origem, sem token nem autenticação",
    padrão: /(origin|origem)/i, exige: /(127\.0\.0\.1|localhost)/i,
    ausente: /(authorization|bearer|token|api[-_ ]?key|senha|password|autentica)/i,
    detalhe: "Origin e cabeçalho declarado por quem chama: fora do navegador ele e forjado com uma linha, e dentro do navegador basta a checagem aceitar a origem errada. Sem token próprio, a API local esta aberta para qualquer página ou processo.",
    correcao: "Exija token longo e aleatório gerado na instalação, conferido em tempo constante em toda rota sensível, alem da checagem de origem." },
  { codigo: "O02", severidade: "critico", peso: 30,
    titulo: "Origem coringa, nula ou qualquer origem aceita",
    padrão: /(access-control-allow-origin|allow[_-]?origins?|origins?|origin)\s*[:=]\s*["']?(\*|null|true)/i,
    detalhe: "Aceitar qualquer origem, origem nula ou refletir a origem recebida apaga a única barreira que existia entre a página web e o agente local.",
    correcao: "Lista fechada com a origem exata da interface legítima, sem coringa, sem null e sem refletir o cabeçalho recebido." },
  { codigo: "O03", severidade: "alto", peso: 22,
    titulo: "Checagem de origem por trecho, sufixo ou expressão frouxa",
    padrão: /(origin|origem)[^\n]{0,80}(includes|startsWith|endsWith|indexOf|match|test\s*\()/i,
    detalhe: "Conferir trecho ou sufixo da origem aceita domínio atacante que contem o texto esperado, como interface.exemplo.com.atacante.test.",
    correcao: "Compare a origem inteira, normalizada, contra a lista fechada, com igualdade exata de esquema, host e porta." },
  { codigo: "O04", severidade: "critico", peso: 30,
    titulo: "Serviço exposto fora do computador local",
    padrão: /(0\.0\.0\.0|::|host\s*[:=]\s*["']?\*|bind[^\n]{0,30}all)/i,
    detalhe: "Escutar em todas as interfaces tira o agente do computador e o coloca na rede local inteira, onde qualquer aparelho pode chamar.",
    correcao: "Escute somente em 127.0.0.1 e, se precisar de rede, coloque autenticação forte e TLS na frente, nunca exposição direta." },
  { codigo: "O05", severidade: "alto", peso: 20,
    titulo: "Sem validação de Host: porta aberta para DNS rebinding",
    padrão: /(127\.0\.0\.1|localhost)/i,
    ausente: /(allowed[_-]?hosts?|headers\.host|dns[_-]?rebinding)/i,
    detalhe: "Sem conferir o cabeçalho Host, um domínio atacante pode resolver para 127.0.0.1 e a página passa a falar com o agente como se fosse local.",
    correcao: "Valide Host contra 127.0.0.1 e localhost com a porta esperada e recuse qualquer outro valor antes de rotear." },
  { codigo: "O06", severidade: "alto", peso: 20,
    titulo: "Ação sensível por GET ou sem confirmação",
    padrão: /(get|GET)[^\n]{0,60}(execut|rodar|run|shell|comando|arquivo|file|delete|apagar|instalar|install)/i,
    detalhe: "Ação que executa, apaga ou instala respondendo a GET pode ser disparada por imagem, link ou pre-carregamento de página qualquer.",
    correcao: "Ação sensível so por POST com token, cabeçalho próprio e confirmação da pessoa na interface legítima." },
  { codigo: "O07", severidade: "alto", peso: 18,
    titulo: "WebSocket sem autenticação nem origem conferida",
    padrão: /(websocket|ws:\/\/|socket\.io)/i,
    ausente: /(authorization|bearer|token)/i,
    detalhe: "Canal WebSocket aberto aceita conexao de página qualquer e vira controle remoto do agente sem passar pelas rotas HTTP.",
    correcao: "Autentique o aperto de mao do WebSocket com o mesmo token e a mesma lista fechada de origem das rotas HTTP." },
  { codigo: "O08", severidade: "medio", peso: 12,
    titulo: "Token na URL, em log ou comparado sem tempo constante",
    padrão: /([?&]token=|console\.log[^\n]{0,60}token|token\s*===|===\s*token)/i,
    detalhe: "Token em URL vaza em histórico e log, e comparação comum vaza prefixo por tempo de resposta.",
    correcao: "Token so em cabeçalho Authorization, nunca em URL nem log, conferido em tempo constante e com tamanho fechado." },
  { codigo: "O09", severidade: "medio", peso: 10,
    titulo: "Credencial com origem coringa no CORS",
    padrão: /(allow[_-]?credentials?|access-control-allow-credentials)[^\n]{0,40}true/i,
    exige: /(\*|allow[_-]?origins?\s*[:=]\s*["']?\*)/i,
    detalhe: "Credencial liberada junto de origem coringa entrega a sessão local para qualquer página que pedir.",
    correcao: "Credencial somente com origem exata da lista fechada, nunca com coringa." },
  { codigo: "O10", severidade: "medio", peso: 10,
    titulo: "Sem limite de chamadas nem registro de decisão",
    padrão: /(127\.0\.0\.1|localhost|api|agente|agent)/i,
    ausente: /(rate[_-]?limit|limite|throttle|registro|auditoria|log de decis)/i,
    detalhe: "Sem limite e sem registro, tentativa repetida de página atacante passa despercebida e sem freio.",
    correcao: "Limite de chamadas por origem e registro de decisão sem segredo: quando, rota, origem declarada e resultado." },
];

export function origemExataValida(origem, permitidas) {
  if (typeof origem !== "string" || !Array.isArray(permitidas)) return false;
  let url;
  try { url = new URL(origem); } catch { return false; }
  if (url.username || url.password) return false;
  const normalizada = `${url.protocol}//${url.host}`;
  return permitidas.some((permitida) => {
    try {
      const p = new URL(permitida);
      return normalizada === `${p.protocol}//${p.host}`;
    } catch { return false; }
  });
}
export function tokenAceitavel(token) {
  return typeof token === "string" && token.length >= 32 && token.length <= 256
    && /^[A-Za-z0-9._~+/=-]+$/.test(token);
}
export function hostLocalValido(host, portaEsperada) {
  if (typeof host !== "string") return false;
  const [nome, porta] = host.split(":");
  if (nome !== "127.0.0.1" && nome !== "localhost") return false;
  if (portaEsperada === undefined) return true;
  return Number(porta) === Number(portaEsperada);
}

function linhaDoTrecho(texto, indice) {
  return texto.slice(0, indice).split("\n").length;
}
export function analisar(entrada, opcoes = {}) {
  const texto = typeof entrada === "string" ? entrada : "";
  if (texto.trim().length === 0) {
    return { erro: "erro de entrada: cole a configuração ou o trecho do agente local para auditar.",
      nota: null, classificacao: "erro", formato: "vazio", resumo: {}, itens: [], achados: [], roteiro: [] };
  }
  if (texto.length > 1024 * 1024) {
    return { erro: "erro de entrada: texto maior que 1 MB recusado por seguranca.",
      nota: null, classificacao: "erro", formato: "grande", resumo: {}, itens: [], achados: [], roteiro: [] };
  }
  const achados = [];
  for (const regra of REGRAS) {
    const casamento = texto.match(regra.padrão);
    if (!casamento) continue;
    if (regra.exige && !regra.exige.test(texto)) continue;
    if (regra.ausente && regra.ausente.test(texto)) continue;
    achados.push({
      codigo: regra.codigo, severidade: regra.severidade, peso: regra.peso,
      titulo: regra.titulo, detalhe: regra.detalhe, correcao: regra.correcao,
      alvo: `linha ${linhaDoTrecho(texto, casamento.index ?? 0)}`,
      trecho: casamento[0].slice(0, 120),
    });
  }
  const ordem = { critico: 0, alto: 1, medio: 2, baixo: 3 };
  achados.sort((a, b) => ordem[a.severidade] - ordem[b.severidade] || b.peso - a.peso);
  const desconto = achados.reduce((soma, a) => soma + a.peso, 0);
  const nota = Math.max(0, 100 - desconto);
  const classificacao = achados.some((a) => a.severidade === "critico") ? "critica"
    : achados.some((a) => a.severidade === "alto") ? "alta"
    : achados.length > 0 ? "media" : "sem achados";
  const roteiro = roteiroCorreção(achados);
  return {
    erro: null, nota, classificacao,
    formato: /[{[]/.test(texto.trim()[0]) ? "configuração" : "código ou descrição",
    resumo: {
      linhas: texto.split("\n").length,
      criticos: achados.filter((a) => a.severidade === "critico").length,
      altos: achados.filter((a) => a.severidade === "alto").length,
      medios: achados.filter((a) => a.severidade === "medio").length,
      fonte: `${FONTE_CASO.titulo} (${FONTE_CASO.dataPublicacao})`,
    },
    itens: achados.map((a) => a.codigo),
    achados, roteiro,
    matriz: matrizDecisao(texto),
  };
}

export function matrizDecisao(texto) {
  const tem = (padrão) => padrão.test(texto);
  return [
    { condicao: "Escuta só em 127.0.0.1", estado: tem(/0\.0\.0\.0/) ? "não" : "sim" },
    { condicao: "Token ou autenticação presente", estado: tem(/(authorization|bearer|token|api[-_ ]?key)/i) ? "sim" : "não" },
    { condicao: "Origem em lista fechada exata", estado: tem(/(allow[_-]?origins?|origins?)\s*[:=]\s*\[/i) ? "sim" : "não declarado" },
    { condicao: "Host validado contra DNS rebinding", estado: tem(/(allowed[_-]?hosts?|headers\.host)/i) ? "sim" : "não declarado" },
    { condicao: "Limite de chamadas e registro", estado: tem(/(rate[_-]?limit|limite|registro|auditoria)/i) ? "sim" : "não declarado" },
  ];
}

export function roteiroCorreção(achados) {
  if (achados.length === 0) {
    return [
      "Mantenha token, lista fechada de origem e validação de Host ligados e teste com página de outra origem antes de publicar.",
      "Registre a decisão de cada chamada sensível sem gravar segredo e revise o registro quando algo estranho aparecer.",
    ];
  }
  const passos = [
    "Pare de confiar so na origem: gere token longo na instalação e exija o token em toda rota sensível, conferido em tempo constante.",
    "Feche a lista de origem com igualdade exata de esquema, host e porta; apague coringa, null e checagem por trecho.",
    "Escute somente em 127.0.0.1 e valide o cabeçalho Host para fechar a porta do DNS rebinding.",
    "Ação sensível so por POST com token e confirmação; WebSocket com a mesma autenticação do HTTP.",
    "Limite chamadas, registre decisoes sem segredo e prove com teste adversario: página de outra origem, origem forjada e Host trocado precisam receber recusa.",
  ];
  return passos;
}

export function relatorioMarkdown(resultado, dataIso) {
  const linhas = [
    "# Origem que Mente: relatório de auditoria do agente local",
    "",
    `Data: ${dataIso}`,
    `Nota: ${resultado.nota}/100 (${resultado.classificacao})`,
    `Fonte do caso: ${FONTE_CASO.titulo}, ${FONTE_CASO.fonte}.`,
    "",
    "## Achados",
    "",
  ];
  if (resultado.achados.length === 0) linhas.push("Nenhum achado nas regras desta auditoria.");
  for (const a of resultado.achados) {
    linhas.push(`- [${a.severidade}] ${a.codigo} ${a.titulo} (${a.alvo})`);
    linhas.push(`  ${a.detalhe}`);
    linhas.push(`  Correção: ${a.correcao}`);
  }
  linhas.push("", "## Roteiro de correção", "");
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  linhas.push("", "Auditoria local sobre texto colado: nenhum agente real foi contatado e nenhum código foi executado.");
  return linhas.join("\n") + "\n";
}

export const EXEMPLOS = Object.freeze({
  vulneravel: [
    "// agente local de exemplo, padrão do caso",
    "const servidor = criarServidor({ host: '127.0.0.1', porta: 4317 });",
    "servidor.antes((req) => {",
    "  const origin = req.headers.origin;",
    "  if (origin && origin.includes('interface')) return true;",
    "  return false;",
    "});",
    "servidor.get('/executar', (req) => rodarComando(req.query.cmd));",
    "const ws = new WebSocket('ws://127.0.0.1:4317/canal');",
  ].join("\n"),
  parcial: [
    "host: '127.0.0.1'",
    "allow_origins: ['http://127.0.0.1:4317']",
    "authorization: bearer token longo conferido em tempo constante",
    "allowed_hosts: ['127.0.0.1:4317', 'localhost:4317']",
  ].join("\n"),
  corrigido: [
    "host: '127.0.0.1'",
    "allow_origins: ['http://127.0.0.1:4317']",
    "authorization: bearer token longo conferido em tempo constante",
    "allowed_hosts: ['127.0.0.1:4317', 'localhost:4317']",
    "rate_limit: 60 por minuto, registro de decisão sem segredo",
    "POST /executar com token e confirmação da pessoa",
  ].join("\n"),
});
