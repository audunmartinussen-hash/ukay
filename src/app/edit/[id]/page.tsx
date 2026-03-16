import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import SellFormClient from '@/components/SellFormClient'

type Props = { params: Promise<{ id: string }> }

export default async function EditListingPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: listing } = await supabase
    .from('listings')
    .select('*, listing_images(*)')
    .eq('id', id)
    .single()

  if (!listing) notFound()
  if (listing.seller_id !== user.id) redirect('/')

  return (
    <div className="max-w-2xl mx-auto bg-white min-h-screen">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900 text-center">Edit Listing</h1>
      </header>

      <SellFormClient
        defaultLocation={listing.location}
        initialData={{
          id: listing.id,
          title: listing.title,
          description: listing.description || '',
          price: listing.price,
          category: listing.category,
          condition: listing.condition,
          size: listing.size || '',
          brand: listing.brand || '',
          location: listing.location,
          existingImages: (listing.listing_images || []).sort(
            (a: { position: number }, b: { position: number }) => a.position - b.position
          ),
        }}
      />
    </div>
  )
}
