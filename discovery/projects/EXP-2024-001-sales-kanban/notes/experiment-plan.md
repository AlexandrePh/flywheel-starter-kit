# Experiment Plan: Dashboard Kanban de Vendas

**Experiment ID:** EXP-2024-001-A
**Linked to Exploration:** EXP-2024-001
**Duration:** 2024-10-04 - 2024-10-18 (2 semanas)
**Cohort Size:** 10 vendedores (30% do time total)

## Hypothesis
We believe that **um dashboard Kanban visual com busca inteligente**
Will cause **redução na criação de carrinhos duplicados e aumento na velocidade de localização de negociações**
For **vendedores B2B com alto volume de negociações simultâneas**
Resulting in **70% menos duplicatas e 80% de adoção da ferramenta**

## Experiment Design

### Type
- [ ] A/B Test
- [x] Feature Flag Rollout
- [ ] Time-based Cohort
- [x] Allowlist/Beta

### Control vs Treatment
**Control:** Interface atual em lista paginada com filtros básicos
**Treatment:** Dashboard Kanban com drag-and-drop, busca fuzzy e detecção de duplicatas

### Cohort Selection
- **Target Users:** Vendedores com maior volume de carrinhos simultâneos
- **Selection Criteria:**
  - Mínimo 20 negociações ativas
  - Histórico de criação de duplicatas
  - Voluntários para beta testing
  - Mix de senioridade (junior/pleno/senior)
- **Exclusion Criteria:**
  - Vendedores em férias durante o experimento
  - Novos vendedores (< 3 meses)
  - Gerentes (perfil diferente de uso)

## Metrics

### Primary Metric
- **Metric:** Taxa de criação de carrinhos duplicados
- **Current Baseline:** 15 duplicatas/semana (total do grupo de 10)
- **Target:** < 5 duplicatas/semana
- **Minimum Detectable Effect:** 50% de redução

### Secondary Metrics
- **Tempo para localizar negociação:** 45s (média) → < 5s
- **NPS da ferramenta:** Novo → > 7
- **Taxa de adoção diária:** 0% → > 80% após semana 1
- **Deals movidos/dia:** 12 → > 20 (engagement)

### Guardrail Metrics
- Taxa de conversão de carrinho para venda (não pode cair > 5%)
- Tempo médio de fechamento de deal (não pode aumentar)
- Número de interações com cliente (manter ou melhorar)

## Instrumentation Requirements

### Events to Track
```javascript
// Required events (pseudocode)
track("experiment_exposed", {
  experiment_id: "EXP-2024-001-A",
  exploration_id: "EXP-2024-001",
  variant: "control" | "treatment",
  user_id: string,
  sales_person_id: string,
  timestamp: Date
});

track("kanban_deal_moved", {
  experiment_id: "EXP-2024-001-A",
  deal_id: string,
  from_stage: string,
  to_stage: string,
  method: "drag_drop" | "button",
  time_to_complete_ms: number
});

track("deal_search_performed", {
  experiment_id: "EXP-2024-001-A",
  query: string,
  results_count: number,
  selected_position: number,
  time_to_select_ms: number
});

track("duplicate_alert_shown", {
  experiment_id: "EXP-2024-001-A",
  potential_duplicate_count: number,
  user_action: "create_anyway" | "view_existing" | "cancel"
});

track("cart_created", {
  experiment_id: "EXP-2024-001-A",
  is_duplicate: boolean,
  detection_method: "system" | "manual_review"
});
```

### Data Collection
- **Storage:** PostHog events + backup em S3
- **Retention:** 90 dias para dados brutos, agregados indefinidamente
- **Analysis Tool:** PostHog dashboards + Jupyter notebooks para análise profunda

## Risk Assessment

### Technical Risks
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| API do CRM fica lenta com polling | Medium | High | Implementar cache agressivo + circuit breaker |
| Drag & drop buggy em alguns browsers | Low | Medium | Testar em Chrome/Edge/Firefox, fallback para botões |
| Conflitos de concorrência (2 vendedores, 1 deal) | Low | Low | Implementar locking otimista |

### Product Risks
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Resistência dos vendedores à mudança | Medium | High | Onboarding com video + suporte dedicado primeira semana |
| Dados incorretos levam a decisões erradas | Low | High | Validação cruzada com relatórios existentes |
| Feature viciante reduz contato com cliente | Low | Medium | Monitorar métrica de interações |

## Production Write Requirements
**Does this experiment write to production systems?** No (read-only na fase de experimento)

- O experimento apenas LÊ dados do CRM
- Mudanças de status são feitas via API existente do CRM (já em produção)
- Nenhuma escrita direta em banco de dados
- Logs do experimento vão para sistema separado (PostHog)

## Launch Checklist
- [x] Hypothesis clearly stated
- [ ] Metrics instrumented em PostHog
- [ ] Feature flag configurada (LaunchDarkly)
- [ ] Logging verificado em ambiente de staging
- [ ] Error handling testado (API down, timeout, etc)
- [ ] Kill switch ready (1-click disable)
- [x] Analysis plan documented
- [ ] Stakeholders notified (vendas, produto, eng)
- [ ] Video tutorial gravado
- [ ] Canal Slack #kanban-beta criado
- [ ] Vendedores beta confirmados e treinados

## Analysis Plan

### Statistical Approach
- Sample size calculation: 10 vendedores x 14 dias = ~1400 deals movidos (suficiente para detectar 50% redução)
- Statistical test:
  - Chi-square para proporção de duplicatas
  - Mann-Whitney U para tempo de busca (não-normal)
  - NPS direto (não precisa teste)
- Significance level: 0.05 (95% confiança)

### Decision Criteria
- **Ship if:**
  - Duplicatas reduzem > 50%
  - NPS > 7
  - Nenhum impacto negativo em guardrails
- **Iterate if:**
  - Duplicatas reduzem 30-50%
  - NPS 5-7
  - Feedback indica melhorias específicas possíveis
- **Kill if:**
  - Duplicatas não reduzem ou aumentam
  - NPS < 5
  - Taxa de conversão cai > 5%
  - Bugs críticos sem solução rápida

### Timeline
- **Day 1-3:** Monitor intensivo (daily standups)
  - Verificar bugs críticos
  - Coletar feedback imediato
  - Ajustar se necessário
- **Day 7:** First analysis
  - Métricas preliminares
  - Survey qualitativo
  - Decisão continue/stop
- **Day 14:** Final analysis
  - Análise completa de métricas
  - NPS final
  - Recomendação go/no-go
- **Day 18:** Decision & communication

## Communication Plan
- **Stakeholders:**
  - Gerente de Vendas (sponsor)
  - Head of Product
  - Time de Engenharia
  - Vendedores participantes
- **Update Frequency:**
  - Diário: Slack #kanban-beta (bugs, feedback)
  - Semanal: Email com métricas resumidas
  - Biweekly: Reunião de checkpoint (15min)
- **Results Presentation:**
  - 2024-10-18: Apresentação de 30min
  - Formato: Slides + demo ao vivo + Q&A

## Post-Experiment Actions
- [ ] Document results em notes/experiment-results.md
- [ ] Archive dados brutos em S3
- [ ] Update LINEAGE.md com link EXP-2024-001 → EXP-2024-001-A
- [ ] Email decisão para toda empresa
- [ ] Se aprovado:
  - [ ] Criar feature ID (FEAT-2024-XXX)
  - [ ] Planejar rollout completo
  - [ ] Definir squad owner
- [ ] Se reprovado:
  - [ ] Documentar aprendizados
  - [ ] Arquivar código
  - [ ] Retrospectiva com time