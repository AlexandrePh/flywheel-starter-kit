'use client'

import { useEffect } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useKanbanStore } from '@/lib/store'
import { KanbanColumn } from './KanbanColumn'
import { SearchBar } from './SearchBar'
import { Deal, DealStage } from '@/lib/types'
import { useState } from 'react'
import { DealCard } from './DealCard'

export function KanbanBoard() {
  const {
    initializeDeals,
    moveDeal,
    getColumns,
    highlightedDuplicates,
    selectedSalesPerson,
    setSelectedSalesPerson,
    deals,
  } = useKanbanStore()

  const [activeDeal, setActiveDeal] = useState<Deal | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    initializeDeals()
  }, [initializeDeals])

  const columns = getColumns()

  // Get unique salespeople
  const salesPeople = Array.from(new Set(deals.map(d => d.salesPersonId))).map(id => {
    const deal = deals.find(d => d.salesPersonId === id)
    return { id, name: deal?.salesPersonName || '' }
  })

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) {
      setActiveDeal(null)
      return
    }

    const dealId = active.id as string
    const newStage = over.id as DealStage

    // Check if it's a valid stage
    const validStages = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed']
    if (validStages.includes(newStage)) {
      moveDeal(dealId, newStage)
    }

    setActiveDeal(null)
  }

  const handleDragStart = (event: any) => {
    const { active } = event
    const deal = deals.find(d => d.id === active.id)
    if (deal) {
      setActiveDeal(deal)
    }
  }

  const totalDeals = columns.reduce((sum, col) => sum + col.count, 0)
  const totalValue = columns.reduce((sum, col) => sum + col.totalValue, 0)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Kanban de Vendas</h1>
            <p className="text-sm text-gray-600 mt-1">
              {totalDeals} negociações • {formatCurrency(totalValue)} em pipeline
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedSalesPerson || ''}
              onChange={(e) => setSelectedSalesPerson(e.target.value || null)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos os vendedores</option>
              {salesPeople.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <SearchBar />
      </div>

      {/* Kanban Board */}
      <div className="flex-1 p-4 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          onDragStart={handleDragStart}
        >
          <div className="grid grid-cols-5 gap-4 h-full">
            <SortableContext
              items={columns.map(c => c.id)}
              strategy={horizontalListSortingStrategy}
            >
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  highlightedDeals={highlightedDuplicates}
                />
              ))}
            </SortableContext>
          </div>

          <DragOverlay>
            {activeDeal ? (
              <DealCard deal={activeDeal} />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Status Bar */}
      <div className="bg-white border-t p-2">
        <div className="flex justify-between items-center text-xs text-gray-600">
          <div>
            {highlightedDuplicates.length > 0 && (
              <span className="text-red-600 font-medium">
                ⚠️ {highlightedDuplicates.length} possíveis duplicatas destacadas
              </span>
            )}
          </div>
          <div>
            Última atualização: {new Date().toLocaleTimeString('pt-BR')}
          </div>
        </div>
      </div>
    </div>
  )
}