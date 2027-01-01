# Runbook de operação: Origem que Mente


## Contexto

API local de agente em 127.0.0.1 sem autenticacao confiava so na checagem de Origin, que aceitava origem indevida, e pagina web passa a chamar o agente local como se fosse a interface legitima. O auditor le a configuracao colada e aponta confianca so na origem, coringa, checagem por trecho, exposicao de rede, Host nao validado, acao sensivel por GET, WebSocket aberto e token mal guardado, com matriz de decisao e correcao em camadas.

Fonte e data: CVE-2026-160695, publicado em 28/12/2026; verificado em 31/12/2026. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Dez regras com peso declarado: origem sem token, origem coringa ou nula, checagem por trecho, escuta fora do local, Host sem validacao, acao sensivel por GET, WebSocket sem autenticacao, token em URL ou log, credencial com coringa e ausencia de limite e registro. O que o texto nao declara entra como nao declarado na matriz, nunca como seguro.

## Stack e operação

JavaScript puro sem dependencia, nucleo de auditoria testavel, interface acessivel, CLI local com saida por severidade, demonstracao no GitHub Pages, nenhum dado coletado e nenhum agente contatado. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.

## Rollback da publicação e da regra de auditoria
Se uma regra nova passar a acusar configuração correta ou deixar de
acusar confiança só no Origin, reverta primeiro a regra, não a
interface: `git revert` do commit da regra em `src/lib/auditor.js`,
rode `npm test` e `npm run mutation` (os mutants de fonte precisam
morrer, score 100) e só então republique pelo workflow de Pages.
Confira ao vivo os dois exemplos embutidos: o vulnerável precisa acusar
O01 e o corrigido precisa sair sem achado crítico. Se o defeito for só
visual, reverta `src/styles.css` e rode `npm run gate-visual` antes de
republicar, comparando desktop 1440, tablet 768 e celular 390 com as
baselines de `tests/visual/`. Nunca corrija veredito editando baseline
para combinar com tela quebrada.

## Escalação e contatos
Quem chama: mantenedor do repositório, Manoel Victor Duarte, pelo canal
privado de segurança do GitHub (`SECURITY.md`) para relato de falha do
auditor e por issue pública para defeito de regra sem dado sensível.
Escalação em três degraus: regra acusando errado vira issue com a
configuração mínima que reproduz (sem token real); publicação fora do
ar vira rollback imediato pelo procedimento acima; suspeita de que o
auditor vazou texto colado é incidente de privacidade, contenção
primeiro (tirar a página do ar) e relato privado depois. Prazo de
resposta do mantenedor: registrar ciência em até 7 dias, com dono e
prazo nomeados na issue.
