'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { KanbanColumn as KanbanColumnType } from '@/lib/types'
import { DealCard } from './DealCard'

interface KanbanColumnProps {
  column: KanbanColumnType
  highlightedDeals: string[]
}

export function KanbanColumn({ column, highlightedDeals }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: column,
  })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getColumnColor = (stage: string) => {
    const colors: Record<string, string> = {
      prospecting: 'bg-slate-50 border-slate-300',
      qualification: 'bg-blue-50 border-blue-300',
      proposal: 'bg-yellow-50 border-yellow-300',
      negotiation: 'bg-orange-50 border-orange-300',
      closed: 'bg-green-50 border-green-300',
    }
    return colors[stage] || 'bg-gray-50 border-gray-300'
  }

  return (
    <div
      ref={setNodeRef}
      className={`
        flex flex-col h-full rounded-lg border-2
        ${getColumnColor(column.stage)}
        ${isOver ? 'border-dashed border-blue-500 bg-blue-50' : ''}
      `}
    >
      <div className="p-3 border-b bg-white rounded-t-md">
        <div className="flex justify-between items-center mb-1">
          <h2 className="font-semibold text-gray-900">{column.title}</h2>
          <span className="bg-gray-100 text-gray-700 text-sm px-2 py-0.5 rounded-full">
            {column.count}
          </span>
        </div>
        <p className="text-sm text-gray-600">
          {formatCurrency(column.totalValue)}
        </p>
      </div>

      <div className="flex-1 p-3 overflow-y-auto">
        <SortableContext
          items={column.deals.map(d => d.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {column.deals.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                isHighlighted={highlightedDeals.includes(deal.id)}
              />
            ))}
          </div>
        </SortableContext>

        {column.deals.length === 0 && (
          <div className="text-center text-gray-400 mt-8">
            <p className="text-sm">Nenhuma negociação</p>
          </div>
        )}
      </div>
    </div>
  )
}