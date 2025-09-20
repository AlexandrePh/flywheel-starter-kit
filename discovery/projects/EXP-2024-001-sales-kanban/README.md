# Project: Dashboard Kanban de Vendas

**Project ID:** EXP-2024-001
**Status:** 🧪 PoC
**Owner:** Time de Vendas
**Created:** 2024-09-20
**Target Metric:** Redução de carrinhos duplicados em 70%

## Problem Statement
Os vendedores estão se perdendo na interface atual de gestão de negociações, frequentemente criando novos carrinhos quando já existem carrinhos em andamento para o mesmo cliente. Isso causa:
- Duplicação de esforço e retrabalho
- Confusão no processo de vendas
- Perda de histórico de negociação
- Experiência ruim para o cliente que recebe múltiplas propostas desconectadas

## Hypothesis
Se implementarmos um dashboard Kanban visual para gerenciar negociações ativas, os vendedores terão uma visão clara do pipeline e reduziremos a criação de carrinhos duplicados em pelo menos 70%, melhorando a eficiência do processo de vendas.

## Success Criteria
- [ ] Redução de 70% na criação de carrinhos duplicados
- [ ] Tempo médio para localizar uma negociação < 5 segundos
- [ ] 80% dos vendedores preferem a nova interface (NPS > 7)
- [ ] Aumento de 20% na taxa de conversão de carrinho para venda

## Quick Links
- [Notes & Research](./notes/)
- [Notebooks & Analysis](./notebooks/)
- [PoC/Spike Code](./spikes/)
- [Experiment Logs](./logs/)

## Current Phase Checklist

### 🔍 Exploring → PoC
- [x] Problem statement & target metric defined
- [x] Mini-spec with acceptance criteria written
- [x] Exploration/project ID assigned (EXP-2024-001)
- [x] Safe data plan (read-only from CRM API) documented

### 🧪 PoC → Experiment
- [x] Hypothesis + success metric defined
- [ ] Experiment ID assigned (EXP-2024-001-A)
- [ ] Deployment choice made (standalone internal tool)
- [ ] **Writes to production?** No - read-only from CRM
- [ ] Basic logging added

### 📊 Experiment → Integrate to Production
- [ ] Result summary & decision documented
- [ ] Error rate acceptable; no Sev incidents
- [ ] Feature flags/allowlists in place
- [ ] Happy-path tests written

## Timeline
| Date | Milestone | Status |
|------|-----------|--------|
| 2024-09-20 | Project initiated | ✅ |
| 2024-09-27 | PoC complete | ⏳ |
| 2024-10-04 | Experiment launched (10 vendedores) | ⏳ |
| 2024-10-18 | Decision made | ⏳ |