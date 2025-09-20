# Technical Specification: Dashboard Kanban de Vendas

**Spec ID:** EXP-2024-001-spec-v1
**Last Updated:** 2024-09-20
**Status:** Draft

## Overview
Dashboard Kanban interativo para visualização e gestão de negociações de vendas, com foco na redução de carrinhos duplicados através de busca inteligente e visualização clara do pipeline.

## Acceptance Criteria
1. Dashboard carrega em menos de 3 segundos com até 500 cards
2. Busca por CNPJ/nome retorna resultados em < 500ms com fuzzy matching
3. Drag-and-drop atualiza status em tempo real sem refresh da página
4. Sistema detecta e alerta sobre possíveis carrinhos duplicados antes da criação
5. Interface responsiva funciona em telas de 1366x768 ou maiores

## Technical Approach

### Architecture
Arquitetura client-side first com cache local para performance e servidor Node.js leve para integração com CRM.

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Browser   │────▶│   Next.js    │────▶│   CRM API   │
│   (React)   │◀────│   Backend    │◀────│  (Existing) │
└─────────────┘     └──────────────┘     └─────────────┘
       │                   │
       ▼                   ▼
  Local Storage       Redis Cache
  (Draft State)      (API Results)
```

### Data Model
```typescript
// Core entities (using TypeScript/Zod for clarity)
interface Deal {
  id: string;
  customerId: string;
  customerName: string;
  customerCNPJ?: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed';
  salesPersonId: string;
  createdAt: Date;
  updatedAt: Date;
  lastInteraction: Date;
  daysSinceLastInteraction: number;
  tags: string[];
  possibleDuplicates?: string[]; // IDs of potential duplicate deals
}

interface KanbanColumn {
  id: string;
  title: string;
  stage: Deal['stage'];
  deals: Deal[];
  count: number;
  totalValue: number;
}

interface DuplicateAlert {
  dealId: string;
  similarDeals: Array<{
    id: string;
    customerName: string;
    similarity: number; // 0-100 score
    reason: 'same_cnpj' | 'similar_name' | 'same_contact';
  }>;
}
```

### API Contracts
```typescript
// Key API endpoints
GET /api/deals/kanban
Query: {
  salesPersonId?: string;
  dateFrom?: string;
  dateTo?: string;
}
Response: {
  columns: KanbanColumn[];
  totalDeals: number;
  totalValue: number;
}

GET /api/deals/search
Query: {
  q: string; // CNPJ or customer name
  fuzzy?: boolean;
}
Response: {
  deals: Deal[];
  possibleDuplicates: DuplicateAlert[];
}

PATCH /api/deals/:id/stage
Request: {
  stage: Deal['stage'];
  position?: number; // for ordering within column
}
Response: {
  deal: Deal;
  alerts?: DuplicateAlert[];
}

GET /api/deals/check-duplicates
Query: {
  customerName?: string;
  cnpj?: string;
  excludeId?: string;
}
Response: {
  hasDuplicates: boolean;
  duplicates: Deal[];
}
```

### State Management
- **Zustand** para estado global (deals, filtros, user preferences)
- **React Query** para cache e sincronização com backend
- **Optimistic Updates** para drag-and-drop instantâneo
- **Local Storage** para persistir filtros e preferências do usuário

### Data Flow
1. **Initial Load:** Fetch deals do vendedor logado, agrupa por stage, renderiza Kanban
2. **Drag & Drop:** Optimistic update local → API call → Rollback se erro
3. **Search:** Debounced query → Cache check → API call se necessário → Fuzzy match local
4. **Duplicate Check:** Ao criar/mover deal → Check API → Visual alert se duplicata detectada
5. **Real-time Sync:** Polling a cada 30s para mudanças (WebSocket em v2)

## Implementation Phases

### Phase 1: PoC (Vibe Code)
- [ ] Setup Next.js com TypeScript e Tailwind
- [ ] Componente Kanban básico com react-beautiful-dnd
- [ ] Mock data com 50 deals de exemplo
- [ ] Busca simples por nome (client-side)
- [ ] Deploy local e Vercel preview

### Phase 2: Experiment
- [ ] Integração read-only com CRM API
- [ ] Implementar fuzzy search com Fuse.js
- [ ] Detector de duplicatas básico
- [ ] Analytics: track moves, searches, duplicate alerts
- [ ] Feature flag para grupo de 10 vendedores
- [ ] Error boundaries e fallbacks

### Phase 3: Production Integration
- [ ] Full test coverage
- [ ] Production data access
- [ ] Monitoring & alerting
- [ ] Documentation

## Dependencies
- **External APIs:** Nenhuma (fase PoC)
- **Internal Services:** CRM API (read-only)
- **Libraries:**
  - Next.js 14 (App Router)
  - React 18
  - TypeScript
  - Tailwind CSS
  - @dnd-kit/sortable ou react-beautiful-dnd
  - Zustand (state)
  - React Query/TanStack Query
  - Fuse.js (fuzzy search)
  - Zod (validation)

## Security Considerations
- [x] Authentication required: OAuth com sistema existente
- [x] Authorization: Vendedor vê apenas seus deals (gerente vê equipe)
- [x] Data privacy: Não armazenar dados sensíveis localmente
- [x] Rate limiting: 100 requests/min por usuário
- [ ] CORS configuration para Vercel preview
- [ ] API keys em environment variables

## Performance Considerations
- Expected load: 35 usuários simultâneos
- Response time target: < 500ms para APIs, < 100ms para interações UI
- Data volume:
  - ~150 deals ativos por vendedor
  - ~5000 deals totais no sistema
  - Updates a cada 30 segundos
- Optimizations:
  - Virtual scrolling se > 100 cards por coluna
  - Lazy load de detalhes do deal
  - CDN para assets estáticos

## Testing Strategy
### Unit Tests
- Componentes Kanban (render, drag, drop)
- Fuzzy search algorithm
- Duplicate detection logic
- State management actions

### Integration Tests
- Flow completo: load → search → drag → save
- API error handling
- Optimistic update rollback

### User Testing
- Sessão com 3 vendedores (1h cada)
- Tasks: encontrar deal específico, mover entre stages, identificar duplicata
- Métrica: tempo para completar task vs interface atual

## Rollout Strategy
- **Phase 1:** Time de produto (3 pessoas) - 1 semana
- **Phase 2:** 10 vendedores voluntários (30% do time) - 2 semanas
- **Phase 3:** Rollout gradual para todos - 1 semana
- **Phase 4:** Deprecate interface antiga - 30 dias após GA

## Monitoring & Success Metrics
### Technical Metrics
- Error rate < 0.1%
- P99 latency < 1000ms
- Availability > 99.5%
- Cache hit rate > 60%

### Product Metrics
- Taxa de carrinhos duplicados (baseline: 15/semana → target: < 5)
- Tempo médio para encontrar deal (< 5 segundos)
- Deals movidos por dia (proxy for engagement)
- % vendedores usando diariamente após 2 semanas (> 80%)

## Open Technical Questions
- [ ] Usar @dnd-kit ou react-beautiful-dnd para drag and drop?
- [ ] Implementar real-time com WebSockets ou manter polling?
- [ ] Cache no Redis ou apenas in-memory?
- [ ] Como garantir consistência se múltiplos vendedores moverem mesmo deal?
- [ ] Threshold de similaridade para detecção de duplicatas (70%? 80%?)