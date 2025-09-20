'use client'

import { useState, useEffect } from 'react'
import { useKanbanStore } from '@/lib/store'
import Fuse from 'fuse.js'

export function SearchBar() {
  const [inputValue, setInputValue] = useState('')
  const { deals, setSearchQuery, highlightDuplicates, clearHighlights } = useKanbanStore()

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue)

      // If searching, highlight potential duplicates
      if (inputValue) {
        const fuse = new Fuse(deals, {
          keys: ['customerName', 'customerCNPJ'],
          threshold: 0.3,
        })

        const results = fuse.search(inputValue)
        const matchingIds = results.map(r => r.item.id)

        if (matchingIds.length > 1) {
          highlightDuplicates(matchingIds)
        } else {
          clearHighlights()
        }
      } else {
        clearHighlights()
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [inputValue, deals, setSearchQuery, highlightDuplicates, clearHighlights])

  const handleCheckDuplicates = () => {
    const duplicateGroups = useKanbanStore.getState().getDuplicateGroups()
    const allDuplicateIds: string[] = []

    duplicateGroups.forEach(group => {
      group.forEach(deal => {
        allDuplicateIds.push(deal.id)
      })
    })

    if (allDuplicateIds.length > 0) {
      highlightDuplicates(allDuplicateIds)
      alert(`Encontradas ${duplicateGroups.size} grupos de possíveis duplicatas (${allDuplicateIds.length} carrinhos no total)`)
    } else {
      alert('Nenhuma duplicata detectada!')
    }
  }

  return (
    <div className="flex gap-4 items-center">
      <div className="flex-1 relative">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Buscar por nome, CNPJ ou vendedor..."
          className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <svg
          className="absolute left-3 top-2.5 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      <button
        onClick={handleCheckDuplicates}
        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
      >
        🔍 Detectar Duplicatas
      </button>

      <button
        onClick={clearHighlights}
        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
      >
        Limpar Destaques
      </button>
    </div>
  )
}