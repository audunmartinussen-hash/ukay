import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ListingGrid from '@/components/ListingGrid'

export default async function LikesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/likes')

  const { data: likes } = await supabase
    .from('likes')
    .select('listing_id, listings(*, listing_images(*), profiles(*), likes(*))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const listings = (likes || [])
    .map((like: any) => like.listings)
    .filter((l: any) => l !== null && l.status === 'active')

  return (
    <div className="max-w-5xl mx-auto">
      <header className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900">Saved Items</h1>
      </header>

      <div className="px-4 py-4">
        <ListingGrid listings={listings} userId={user.id} />
      </div>
    </div>
  )
}
