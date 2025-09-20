'use client'

import { Deal } from '@/lib/types'
import { useDraggable } from '@dnd-kit/core'

interface DealCardProps {
  deal: Deal
  isHighlighted?: boolean
}

export function DealCard({ deal, isHighlighted = false }: DealCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
    data: deal,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const getPriorityColor = (priority: Deal['priority']) => {
    switch (priority) {
      case 'high': return 'border-red-500'
      case 'medium': return 'border-yellow-500'
      case 'low': return 'border-gray-300'
    }
  }

  const getDaysColor = (days: number) => {
    if (days > 10) return 'text-red-600'
    if (days > 5) return 'text-yellow-600'
    return 'text-gray-600'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        bg-white rounded-lg p-3 shadow-sm border-l-4 cursor-move
        ${getPriorityColor(deal.priority)}
        ${isHighlighted ? 'ring-2 ring-red-500 ring-opacity-50' : ''}
        ${isDragging ? 'opacity-50' : ''}
        hover:shadow-md transition-shadow
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-medium text-sm text-gray-900 line-clamp-2">
          {deal.customerName}
        </h3>
        {deal.possibleDuplicates && deal.possibleDuplicates.length > 0 && (
          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
            ⚠️ Duplicata?
          </span>
        )}
      </div>

      {deal.customerCNPJ && (
        <p className="text-xs text-gray-500 mb-2">{deal.customerCNPJ}</p>
      )}

      <div className="text-lg font-semibold text-gray-900 mb-2">
        {formatCurrency(deal.value)}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">{deal.salesPersonName}</span>
        <span className={getDaysColor(deal.daysSinceLastInteraction)}>
          {deal.daysSinceLastInteraction}d atrás
        </span>
      </div>

      {deal.tags.length > 0 && (
        <div className="mt-2 flex gap-1">
          {deal.tags.map((tag) => (
            <span
              key={tag}
              className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {deal.notes && (
        <p className="mt-2 text-xs text-gray-600 italic line-clamp-2">
          {deal.notes}
        </p>
      )}
    </div>
  )
}