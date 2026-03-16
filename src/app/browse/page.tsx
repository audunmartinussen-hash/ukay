import { createClient } from '@/lib/supabase/server'
import BrowseClient from '@/components/BrowseClient'

export default async function BrowsePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch all active listings with relations
  const { data: listings } = await supabase
    .from('listings')
    .select('*, listing_images(*), profiles(*), likes(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="max-w-5xl mx-auto">
      <header className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900">Browse</h1>
      </header>

      <BrowseClient listings={listings || []} userId={user?.id || null} />
    </div>
  )
}
