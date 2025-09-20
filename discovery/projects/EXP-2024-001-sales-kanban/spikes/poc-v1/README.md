# Dashboard Kanban de Vendas - PoC v1

## Sobre

Proof of Concept para dashboard Kanban de visualização e gestão de negociações de vendas.

## Features Implementadas

✅ **Visualização Kanban**
- 5 colunas: Prospecção, Qualificação, Proposta, Negociação, Fechado
- Contadores e valores totais por coluna
- Cores distintas por estágio

✅ **Drag and Drop**
- Arrastar cards entre colunas
- Atualização automática de status
- Visual feedback durante o arraste

✅ **Busca Inteligente**
- Busca por nome, CNPJ ou vendedor
- Fuzzy matching com Fuse.js
- Destaque de possíveis duplicatas

✅ **Detecção de Duplicatas**
- Identificação por CNPJ idêntico
- Detecção por nome similar
- Indicadores visuais nos cards
- Botão para destacar todas duplicatas

✅ **Filtros**
- Filtro por vendedor
- Busca em tempo real com debounce

✅ **Informações do Card**
- Nome do cliente e CNPJ
- Valor da negociação
- Vendedor responsável
- Dias desde última interação
- Prioridade visual (borda colorida)
- Tags e notas

## Tecnologias Utilizadas

- **Next.js 14** - Framework React
- **TypeScript** - Type safety
- **Tailwind CSS** - Estilização
- **@dnd-kit** - Drag and drop
- **Zustand** - State management
- **Fuse.js** - Fuzzy search

## Como Executar

```bash
# Instalar dependências
pnpm install

# Rodar em desenvolvimento
pnpm run dev

# Build para produção
pnpm run build
```

Acesse http://localhost:3000

## Dados de Teste

O PoC usa dados mockados com:
- 50+ negociações distribuídas entre os estágios
- 4 vendedores fictícios
- 15 empresas com alguns CNPJs duplicados intencionalmente
- Valores entre R$ 10.000 e R$ 500.000

## Métricas a Observar

Durante o teste, observe:
1. **Tempo para localizar uma negociação específica**
2. **Facilidade de identificar duplicatas**
3. **Fluidez do drag and drop**
4. **Clareza da visualização do pipeline**

## Limitações do PoC

- Dados são mockados (não conecta com CRM real)
- Sem persistência (reload perde mudanças)
- Sem autenticação
- Sem real-time updates
- Sem edição inline de valores

## Próximos Passos

Se aprovado para experimento:
1. Integração com API do CRM (read-only)
2. Implementar cache e persistência local
3. Adicionar analytics e tracking
4. Feature flag para grupo beta
5. Deploy em ambiente de staging

## Feedback

Por favor, teste e forneça feedback sobre:
- Usabilidade geral
- Features faltantes críticas
- Bugs encontrados
- Sugestões de melhoria