import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SellFormClient from '@/components/SellFormClient'

export default async function SellPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/sell')

  const { data: profile } = await supabase
    .from('profiles')
    .select('location')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-2xl mx-auto bg-white min-h-screen">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900 text-center">New Listing</h1>
      </header>

      <SellFormClient defaultLocation={profile?.location || ''} />
    </div>
  )
}
