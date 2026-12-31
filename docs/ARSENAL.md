# Arsenal aplicado: origem-que-mente

## Arsenal aplicado: referência, decisão e evidência

Referências estudadas no arsenal de 851 referências (31/12/2026, incluindo a fila A108) e aplicadas neste produto. Referência é repertório, não molde: nenhum código foi copiado e a identidade é própria.

| Referência | Decisão que ela sustentou | Evidência no produto |
|---|---|---|
| apache/apisix | Porta única com política declarada: origem nunca é autenticação, token local e lista de origens são camadas separadas. | Núcleo de política de origem e testes adversários de Origin forjado. |
| modelcontextprotocol/typescript-sdk | Ferramenta de agente com superfície nomeada e permissão por chamada, não confiança implícita no chamador. | Matriz de chamadas permitidas e registro de decisão. |
| imputnet/helium | Superfície mínima conferível: agente local sem serviço embutido desnecessário exposto à web. | Checklist de exposição e varredura da configuração. |
| semgrep/semgrep | Regra nomeada para padrão perigoso: checagem só de Origin vira achado com severidade e correção. | Regras de detecção e relatório de prova. |
