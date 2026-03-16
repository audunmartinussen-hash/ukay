'use client'

import { CATEGORIES, getCategoryLabel } from '@/lib/types'

type Props = {
  selected: string | null
  onChange: (category: string | null) => void
}

export default function CategoryChips({ selected, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onChange(null)}
        className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
          selected === null
            ? 'bg-amber-700 text-white'
            : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
        }`}
      >
        All
      </button>
      {CATEGORIES.map((category) => (
        <button
          key={category}
          onClick={() => onChange(selected === category ? null : category)}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === category
              ? 'bg-amber-700 text-white'
              : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
          }`}
        >
          {getCategoryLabel(category)}
        </button>
      ))}
    </div>
  )
}
