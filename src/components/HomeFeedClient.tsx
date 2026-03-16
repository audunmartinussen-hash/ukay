'use client'

import { useState } from 'react'
import type { Listing } from '@/lib/types'
import ListingGrid from './ListingGrid'
import CategoryChips from './CategoryChips'

type Props = {
  latestListings: Listing[]
  trendingListings: Listing[]
  userId: string | null
}

export default function HomeFeedClient({ latestListings, trendingListings, userId }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredListings = selectedCategory
    ? latestListings.filter((l) => l.category === selectedCategory)
    : latestListings

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Category filters */}
      <CategoryChips selected={selectedCategory} onChange={setSelectedCategory} />

      {/* Trending section */}
      {trendingListings.length > 0 && !selectedCategory && (
        <section>
          <h2 className="text-lg font-semibold text-stone-900 mb-3">Trending</h2>
          <ListingGrid listings={trendingListings} userId={userId} />
        </section>
      )}

      {/* Latest listings */}
      <section>
        <h2 className="text-lg font-semibold text-stone-900 mb-3">
          {selectedCategory ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}` : 'Latest'}
        </h2>
        <ListingGrid listings={filteredListings} userId={userId} />
      </section>
    </div>
  )
}
