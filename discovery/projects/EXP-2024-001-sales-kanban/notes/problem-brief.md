# Problem Brief: Dashboard Kanban de Vendas

## Executive Summary
Os vendedores perdem tempo significativo navegando pela interface atual de gestão de negociações, resultando na criação frequente de carrinhos duplicados para clientes que já têm negociações em andamento. Um dashboard Kanban visual pode reduzir drasticamente esse problema, melhorando a eficiência das vendas e a experiência do cliente.

## Problem Context

### User Problem
**Vendedores** (equipe de 35 pessoas) enfrentam dificuldades para visualizar rapidamente o status de suas negociações ativas. A interface atual em formato de lista não oferece uma visão clara do pipeline, causando:
- Perda de 15-20 minutos por dia procurando negociações específicas
- Criação de 3-5 carrinhos duplicados por vendedor/semana
- Frustração e diminuição da produtividade
- Clientes recebendo múltiplas propostas desconectadas

### Current State
Atualmente os vendedores:
- Usam uma lista paginada com filtros básicos
- Mantêm planilhas Excel paralelas para controle pessoal
- Dependem da memória para lembrar status de negociações
- Usam a busca por nome do cliente (que falha com variações de grafia)

### Market/Competitive Context
- **Pipedrive:** Oferece visão Kanban nativa com drag-and-drop
- **HubSpot:** Pipeline visual com automações
- **Salesforce:** Customizable Kanban boards
- **Trello/Monday:** Muitas empresas adaptam ferramentas de projeto para vendas

## Jobs to Be Done (JTBD)
1. **When** inicio meu dia de trabalho **I want to** ver rapidamente todas minhas negociações ativas **So I can** priorizar meu dia
2. **When** um cliente me contata **I want to** localizar instantaneamente seu carrinho **So I can** continuar a negociação sem criar duplicatas
3. **When** preciso fazer follow-up **I want to** identificar negociações paradas **So I can** reativar oportunidades

## User Stories
- Como vendedor, quero visualizar todas minhas negociações em um board Kanban para ter visão clara do meu pipeline
- Como vendedor, quero buscar rapidamente por cliente/CNPJ para evitar criar carrinhos duplicados
- Como gerente de vendas, quero ver o pipeline da equipe para identificar gargalos
- Como vendedor, quero arrastar cards entre etapas para atualizar status rapidamente

## Solution Hypothesis
We believe that **implementar um dashboard Kanban interativo**
For **vendedores e gerentes de vendas**
Will achieve **redução de 70% em carrinhos duplicados e 30% no tempo gasto procurando negociações**
We will know we are successful when **métricas de duplicação caem e NPS dos vendedores > 7**

## Risks & Assumptions
### Assumptions
- Vendedores têm acesso consistente a computadores/notebooks durante o dia
- API do CRM atual pode suportar queries em tempo real
- Vendedores estão dispostos a mudar seu processo de trabalho

### Risks
- **Technical:** API do CRM pode ter limitações de rate limiting → Implementar cache agressivo
- **Product:** Resistência à mudança dos vendedores mais antigos → Programa de onboarding e champions
- **Business:** Pode não reduzir duplicações se o problema for processo, não ferramenta → Validar com PoC rápido

## MVP Scope
### In Scope
- Board Kanban com colunas: Prospecção, Qualificação, Proposta, Negociação, Fechado
- Busca rápida por nome/CNPJ com fuzzy matching
- Cards mostrando: Cliente, Valor, Dias parado, Última interação
- Drag-and-drop para mover entre etapas
- Filtros por vendedor, período, valor
- Indicador visual de carrinhos duplicados potenciais

### Out of Scope
- Automações de movimento entre etapas
- Integração com WhatsApp/Email
- Relatórios gerenciais complexos
- Mobile app
- Edição inline de valores

## Success Metrics
- **Primary:** Taxa de criação de carrinhos duplicados (baseline: 15/semana → target: < 5/semana)
- **Secondary:**
  - Tempo médio para localizar negociação (< 5 segundos)
  - NPS dos vendedores com a ferramenta (> 7)
  - Adoção da ferramenta (> 80% uso diário após 2 semanas)
- **Guardrails:**
  - Tempo de carregamento do dashboard (< 3 segundos)
  - Disponibilidade (> 99%)

## Open Questions
- [ ] Qual a volumetria atual de carrinhos ativos por vendedor?
- [ ] Existem regras de negócio complexas para mudança de status?
- [ ] Como identificar automaticamente possíveis duplicatas?
- [ ] Vendedores preferem visão individual ou conseguem ver carrinhos de outros?

## References
- Análise de logs do CRM atual (Setembro 2024)
- Pesquisa com 12 vendedores sobre pain points
- Benchmark de ferramentas de vendas B2B