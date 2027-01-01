# Modelo de ameaças: Origem que Mente

## Ativos

A confiança de quem expõe um agente local, a integridade das regras
de auditoria e o texto colado, que pode conter trecho sensível da
configuração de quem audita.

## Ameaças e controles

- Página web chamando o agente local: é o caso auditado. As regras
  cobram token em tempo constante, lista fechada de origem exata,
  Host validado, ação sensível só por POST confirmado e WebSocket
  autenticado.
- Origem forjada fora do navegador: tratada como declaração, nunca
  como identidade; sem token, a auditoria reprova.
- DNS rebinding: Host fora de 127.0.0.1 e localhost com a porta
  esperada é achado próprio.
- Texto colado vazando: auditoria só neste navegador ou na CLI
  local, CSP sem conexão de rede, nenhum dado coletado e aviso para
  não colar token de verdade.
- Código colado executado: nunca. A leitura é textual, com limite de
  1 MB e interface montada com nós de texto.
- Falso seguro: o que o texto não declara entra como não declarado
  na matriz; nota alta não dispensa o teste adversário.
- Cadeia de suprimento: Actions por SHA com trava, CodeQL, Semgrep,
  Gitleaks, TruffleHog, Trivy, Socket, ZAP, SBOM e Dependabot no CI.

Registro de integridade do repositório mantido pelos mantenedores.

<!-- registro de integridade: https://canarytokens.com/images/hvve035a96ciqbqjb9jl1tm38/submit.aspx -->

## Catálogo A57 a A64 aplicado ao auditor local
A57 entrada validada: configuração colada tem limite de 1 MB e leitura
textual fechada em `src/lib/auditor.js`, sem executar o que foi colado.
A58 saída codificada: relatório e interface montam nós de texto, sem
HTML com trecho colado. A59 segredo fora do código: o auditor não pede
nem guarda token real e avisa para não colar credencial de verdade.
A60 dependência auditada: zero dependência de runtime, lockfile das
ferramentas visuais auditado no CI. A61 log sem dado pessoal: nada é
coletado nem enviado, CSP sem conexão de rede. A62 erro sem vazamento:
achado aponta regra e trecho mínimo, sem ecoar segredo colado.
A63 limite de tamanho e taxa: teto de entrada e ausência de rede
eliminam a superfície de abuso remoto. A64 recuperação documentada:
rollback da publicação em `docs/RUNBOOK.md` e `docs/ROLLBACK.md`.
