export type DealStage = 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed'

export interface Deal {
  id: string
  customerId: string
  customerName: string
  customerCNPJ?: string
  value: number
  stage: DealStage
  salesPersonId: string
  salesPersonName: string
  createdAt: Date
  updatedAt: Date
  lastInteraction: Date
  daysSinceLastInteraction: number
  tags: string[]
  possibleDuplicates?: string[]
  priority: 'low' | 'medium' | 'high'
  notes?: string
}

export interface KanbanColumn {
  id: string
  title: string
  stage: DealStage
  deals: Deal[]
  count: number
  totalValue: number
}

export interface DuplicateAlert {
  dealId: string
  similarDeals: Array<{
    id: string
    customerName: string
    similarity: number
    reason: 'same_cnpj' | 'similar_name' | 'same_contact'
  }>
}

export interface SalesPerson {
  id: string
  name: string
  email: string
  avatar?: string
}