'use client'

import { useState, useMemo } from 'react'
import type { Listing } from '@/lib/types'
import { CATEGORIES, CONDITIONS, LOCATIONS, getCategoryLabel, getConditionLabel } from '@/lib/types'
import ListingGrid from './ListingGrid'

type Props = {
  listings: Listing[]
  userId: string | null
}

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'most_liked'

export default function BrowseClient({ listings, userId }: Props) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('')
  const [location, setLocation] = useState<string>('')
  const [condition, setCondition] = useState<string>('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState<SortOption>('newest')
  const [showFilters, setShowFilters] = useState(false)

  const filtered = useMemo(() => {
    let result = [...listings]

    // Text search
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description?.toLowerCase().includes(q) ||
          l.brand?.toLowerCase().includes(q)
      )
    }

    // Category
    if (category) result = result.filter((l) => l.category === category)

    // Location
    if (location) result = result.filter((l) => l.location === location)

    // Condition
    if (condition) result = result.filter((l) => l.condition === condition)

    // Price range
    if (minPrice) result = result.filter((l) => l.price >= Number(minPrice))
    if (maxPrice) result = result.filter((l) => l.price <= Number(maxPrice))

    // Sort
    switch (sort) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'price_asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'most_liked':
        result.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
        break
    }

    return result
  }, [listings, search, category, location, condition, minPrice, maxPrice, sort])

  const activeFilterCount = [category, location, condition, minPrice, maxPrice].filter(Boolean).length

  return (
    <div className="px-4 py-4">
      {/* Search bar */}
      <div className="relative mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items, brands..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
        />
      </div>

      {/* Filter toggle + sort */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
            activeFilterCount > 0
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-white border-stone-200 text-stone-600'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-amber-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="px-3 py-1.5 rounded-lg text-sm bg-white border border-stone-200 text-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-600"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="most_liked">Most Liked</option>
        </select>

        <span className="text-sm text-stone-400 ml-auto">{filtered.length} items</span>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-white border border-stone-200 rounded-lg p-4 mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{getCategoryLabel(c)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                <option value="">All locations</option>
                {LOCATIONS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                <option value="">Any condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>{getConditionLabel(c.value)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Price range (₱)</label>
              <div className="flex gap-1 items-center">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
                <span className="text-stone-400 text-xs">-</span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={() => {
                setCategory('')
                setLocation('')
                setCondition('')
                setMinPrice('')
                setMaxPrice('')
              }}
              className="text-sm text-amber-700 font-medium hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      <ListingGrid listings={filtered} userId={userId} />
    </div>
  )
}
