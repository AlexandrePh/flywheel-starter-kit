import { create } from 'zustand'
import { Deal, DealStage, KanbanColumn } from './types'
import { generateMockDeals } from './mock-data'

interface KanbanStore {
  deals: Deal[]
  searchQuery: string
  selectedSalesPerson: string | null
  highlightedDuplicates: string[]

  // Actions
  initializeDeals: () => void
  moveDeal: (dealId: string, newStage: DealStage) => void
  setSearchQuery: (query: string) => void
  setSelectedSalesPerson: (salesPersonId: string | null) => void
  highlightDuplicates: (dealIds: string[]) => void
  clearHighlights: () => void

  // Computed
  getColumns: () => KanbanColumn[]
  getFilteredDeals: () => Deal[]
  getDuplicateGroups: () => Map<string, Deal[]>
}

export const useKanbanStore = create<KanbanStore>((set, get) => ({
  deals: [],
  searchQuery: '',
  selectedSalesPerson: null,
  highlightedDuplicates: [],

  initializeDeals: () => {
    const mockDeals = generateMockDeals()
    set({ deals: mockDeals })
  },

  moveDeal: (dealId: string, newStage: DealStage) => {
    set((state) => ({
      deals: state.deals.map((deal) =>
        deal.id === dealId
          ? {
              ...deal,
              stage: newStage,
              updatedAt: new Date(),
              lastInteraction: new Date(),
              daysSinceLastInteraction: 0,
            }
          : deal
      ),
    }))
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query })
  },

  setSelectedSalesPerson: (salesPersonId: string | null) => {
    set({ selectedSalesPerson: salesPersonId })
  },

  highlightDuplicates: (dealIds: string[]) => {
    set({ highlightedDuplicates: dealIds })
  },

  clearHighlights: () => {
    set({ highlightedDuplicates: [] })
  },

  getFilteredDeals: () => {
    const { deals, searchQuery, selectedSalesPerson } = get()

    let filtered = [...deals]

    // Filter by salesperson
    if (selectedSalesPerson) {
      filtered = filtered.filter(deal => deal.salesPersonId === selectedSalesPerson)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(deal =>
        deal.customerName.toLowerCase().includes(query) ||
        deal.customerCNPJ?.toLowerCase().includes(query) ||
        deal.salesPersonName.toLowerCase().includes(query)
      )
    }

    return filtered
  },

  getColumns: () => {
    const filteredDeals = get().getFilteredDeals()
    const stages: DealStage[] = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed']
    const stageNames = {
      prospecting: 'Prospecção',
      qualification: 'Qualificação',
      proposal: 'Proposta',
      negotiation: 'Negociação',
      closed: 'Fechado',
    }

    return stages.map((stage) => {
      const stageDeals = filteredDeals.filter((deal) => deal.stage === stage)
      return {
        id: stage,
        title: stageNames[stage],
        stage,
        deals: stageDeals,
        count: stageDeals.length,
        totalValue: stageDeals.reduce((sum, deal) => sum + deal.value, 0),
      }
    })
  },

  getDuplicateGroups: () => {
    const deals = get().deals
    const groups = new Map<string, Deal[]>()

    // Group by CNPJ
    deals.forEach(deal => {
      if (deal.customerCNPJ) {
        const existing = groups.get(deal.customerCNPJ) || []
        existing.push(deal)
        if (existing.length > 1) {
          groups.set(deal.customerCNPJ, existing)
        }
      }
    })

    // Check for similar names
    deals.forEach(deal => {
      const similarDeals = deals.filter(otherDeal =>
        otherDeal.id !== deal.id &&
        otherDeal.customerName.toLowerCase().includes(deal.customerName.toLowerCase().split(' ')[0]) &&
        !groups.has(deal.customerCNPJ || '')
      )

      if (similarDeals.length > 0) {
        const key = `name-${deal.customerName}`
        const existing = groups.get(key) || [deal]
        similarDeals.forEach(similarDeal => {
          if (!existing.find(d => d.id === similarDeal.id)) {
            existing.push(similarDeal)
          }
        })
        if (existing.length > 1) {
          groups.set(key, existing)
        }
      }
    })

    return groups
  },
}))