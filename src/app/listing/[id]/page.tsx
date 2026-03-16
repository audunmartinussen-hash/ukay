import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ListingDetailClient from '@/components/ListingDetailClient'
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: listing } = await supabase
    .from('listings')
    .select('title, description, price, listing_images(*)')
    .eq('id', id)
    .single()

  if (!listing) return { title: 'Listing not found' }

  const coverImage = listing.listing_images?.find((img: { position: number }) => img.position === 0)
    || listing.listing_images?.[0]

  return {
    title: `${listing.title} — Ukay`,
    description: listing.description || `₱${listing.price} on Ukay`,
    openGraph: {
      title: listing.title,
      description: listing.description || `₱${listing.price} on Ukay`,
      images: coverImage ? [coverImage.image_url] : [],
    },
  }
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: listing } = await supabase
    .from('listings')
    .select('*, listing_images(*), profiles(*), likes(*)')
    .eq('id', id)
    .single()

  if (!listing) notFound()

  // Get seller's listing count
  const { count: sellerListingCount } = await supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', listing.seller_id)
    .eq('status', 'active')

  // Get related listings (same category, excluding this one)
  const { data: related } = await supabase
    .from('listings')
    .select('*, listing_images(*), profiles(*), likes(*)')
    .eq('status', 'active')
    .eq('category', listing.category)
    .neq('id', listing.id)
    .order('created_at', { ascending: false })
    .limit(4)

  return (
    <ListingDetailClient
      listing={listing}
      related={related || []}
      userId={user?.id || null}
      sellerListingCount={sellerListingCount || 0}
    />
  )
}
