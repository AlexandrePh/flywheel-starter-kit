import { Deal, DealStage } from './types'

const companies = [
  { name: 'Tech Solutions Ltda', cnpj: '12.345.678/0001-90' },
  { name: 'Inovação Digital SA', cnpj: '23.456.789/0001-01' },
  { name: 'Consultoria Prime', cnpj: '34.567.890/0001-12' },
  { name: 'Serviços Integrados', cnpj: '45.678.901/0001-23' },
  { name: 'Logística Express', cnpj: '56.789.012/0001-34' },
  { name: 'Comércio Global', cnpj: '67.890.123/0001-45' },
  { name: 'Indústria Nacional', cnpj: '78.901.234/0001-56' },
  { name: 'Tech Solutions Brasil', cnpj: '12.345.678/0002-71' }, // Similar name
  { name: 'Grupo Financeiro Alpha', cnpj: '89.012.345/0001-67' },
  { name: 'Varejo Plus', cnpj: '90.123.456/0001-78' },
  { name: 'Energia Sustentável', cnpj: '01.234.567/0001-89' },
  { name: 'Telecom Networks', cnpj: '12.345.678/0001-90' }, // Duplicate CNPJ
  { name: 'Saúde & Bem-estar', cnpj: '23.456.789/0001-90' },
  { name: 'Educação Moderna', cnpj: '34.567.890/0001-01' },
  { name: 'Agronegócio Brasil', cnpj: '45.678.901/0001-12' },
]

const salesPeople = [
  { id: 'sp1', name: 'João Silva' },
  { id: 'sp2', name: 'Maria Santos' },
  { id: 'sp3', name: 'Pedro Oliveira' },
  { id: 'sp4', name: 'Ana Costa' },
]

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function daysSince(date: Date): number {
  const diff = Date.now() - date.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

function generateDeal(index: number, stage: DealStage): Deal {
  const company = companies[Math.floor(Math.random() * companies.length)]
  const salesPerson = salesPeople[Math.floor(Math.random() * salesPeople.length)]
  const createdAt = randomDate(new Date(2024, 7, 1), new Date())
  const lastInteraction = randomDate(createdAt, new Date())

  const priorities: Deal['priority'][] = ['low', 'medium', 'high']
  const priority = priorities[Math.floor(Math.random() * priorities.length)]

  const value = Math.round(Math.random() * 500000) + 10000

  // Add possible duplicates for some deals
  const hasDuplicates = Math.random() > 0.8
  const possibleDuplicates = hasDuplicates
    ? [`deal-${Math.floor(Math.random() * 100)}`, `deal-${Math.floor(Math.random() * 100)}`]
    : undefined

  return {
    id: `deal-${index}`,
    customerId: `customer-${index}`,
    customerName: company.name,
    customerCNPJ: company.cnpj,
    value,
    stage,
    salesPersonId: salesPerson.id,
    salesPersonName: salesPerson.name,
    createdAt,
    updatedAt: lastInteraction,
    lastInteraction,
    daysSinceLastInteraction: daysSince(lastInteraction),
    tags: Math.random() > 0.5 ? ['urgente'] : [],
    possibleDuplicates,
    priority,
    notes: Math.random() > 0.7 ? 'Cliente solicitou proposta revisada' : undefined,
  }
}

export function generateMockDeals(): Deal[] {
  const deals: Deal[] = []
  const stages: DealStage[] = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed']
  const distribution = [15, 12, 8, 10, 5] // Number of deals per stage

  let dealIndex = 0
  stages.forEach((stage, stageIndex) => {
    const count = distribution[stageIndex]
    for (let i = 0; i < count; i++) {
      deals.push(generateDeal(dealIndex++, stage))
    }
  })

  // Add some intentional duplicates
  deals.push({
    ...generateDeal(100, 'prospecting'),
    customerName: 'Tech Solutions Ltda',
    customerCNPJ: '12.345.678/0001-90',
    possibleDuplicates: ['deal-0'],
  })

  deals.push({
    ...generateDeal(101, 'qualification'),
    customerName: 'Tech Solutions Brasil', // Similar name
    customerCNPJ: '12.345.678/0002-71',
    possibleDuplicates: ['deal-0', 'deal-100'],
  })

  return deals
}