# Origem que Mente

**Origin declarado não é identidade.**
Auditor local que aponta quando a API do agente em 127.0.0.1 confia
só no cabeçalho Origin, sem token, e mostra a correção em camadas.

Usar: https://manoelvictord.github.io/origem-que-mente/

## A dor, com fonte e data

O CVE-2026-160695, publicado em 28/12/2026, descreve API local de
agente em 127.0.0.1 sem autenticação confiando só na checagem de
Origin, que aceitava origem indevida: página web passa a chamar o
agente local como se fosse a interface legítima.

## Como funciona

Cole a configuração ou o trecho do servidor local, sem token de
verdade. Dez regras conferem origem sem token, coringa, checagem por
trecho, exposição de rede, Host, ação sensível por GET, WebSocket,
token mal guardado, credencial com coringa e limite com registro. O
resultado traz nota, achados com linha e correção, matriz de decisão
com o que o texto não declara e roteiro em camadas, com exportação
em relatório e JSON. A CLI faz o mesmo no terminal, com código de
saída por severidade.

```bash
node bin/origem-que-mente.mjs examples/vulneravel.txt
npm test
```

## Limites honestos

Auditoria sobre texto colado: nenhum agente real é contatado, nenhum
código é executado e nenhuma exploração é feita. Regra que o texto
não declara entra como não declarado, nunca como seguro. A prova
final é o teste adversário no seu agente: outra origem, origem
forjada e Host trocado precisam receber recusa.

## Segurança e governança

Modelo de ameaças em `THREAT-MODEL.md`, política em `SECURITY.md`,
privacidade em `PRIVACY.md`, vereditos em `docs/ESPECIALISTAS.md` e
matriz em `docs/MATRIZ-TESTES.md`. Licença MIT.

<!-- registro de integridade: https://canarytokens.com/images/hvve035a96ciqbqjb9jl1tm38/submit.aspx -->
