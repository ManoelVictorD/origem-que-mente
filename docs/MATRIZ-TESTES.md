# Matriz de testes: Origem que Mente

API local de agente em 127.0.0.1 sem autenticacao confiava so na checagem de Origin, que aceitava origem indevida, e pagina web passa a chamar o agente local como se fosse a interface legitima. O auditor le a configuracao colada e aponta confianca so na origem, coringa, checagem por trecho, exposicao de rede, Host nao validado, acao sensivel por GET, WebSocket aberto e token mal guardado, com matriz de decisao e correcao em camadas.

Fonte e data: CVE-2026-160695, publicado em 28/12/2026; verificado em 31/12/2026.

Vereditos registrados com referência, decisão e evidência executável no CI.
