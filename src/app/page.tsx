import { createClient } from '@/lib/supabase/server'
import HomeFeedClient from '@/components/HomeFeedClient'
import Link from 'next/link'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  // Latest listings
  const { data: latest } = await supabase
    .from('listings')
    .select('*, listing_images(*), profiles(*), likes(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(20)

  // Trending (most liked in last 7 days)
  const { data: trending } = await supabase
    .from('listings')
    .select('*, listing_images(*), profiles(*), likes(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(50)

  // Sort trending by like count
  const trendingListings = (trending || [])
    .map((l) => ({ ...l, likeCount: l.likes?.length || 0 }))
    .filter((l) => l.likeCount > 0)
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, 8)

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-serif font-bold text-stone-900">Ukay</h1>
          {user ? (
            <Link
              href="/likes"
              className="text-stone-500 hover:text-stone-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </Link>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-amber-700 hover:underline"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <HomeFeedClient
        latestListings={latest || []}
        trendingListings={trendingListings}
        userId={user?.id || null}
      />
    </div>
  )
}
