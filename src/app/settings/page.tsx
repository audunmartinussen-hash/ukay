import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsClient from '@/components/SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/settings')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  return (
    <div className="max-w-2xl mx-auto bg-white min-h-screen">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900 text-center">Settings</h1>
      </header>

      <SettingsClient profile={profile} />
    </div>
  )
}
