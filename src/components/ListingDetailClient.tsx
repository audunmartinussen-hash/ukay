'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Listing } from '@/lib/types'
import { formatPrice, getConditionLabel, getCategoryLabel, timeAgo } from '@/lib/types'
import LikeButton from './LikeButton'
import ListingGrid from './ListingGrid'

type Props = {
  listing: Listing
  related: Listing[]
  userId: string | null
  sellerListingCount: number
}

export default function ListingDetailClient({ listing, related, userId, sellerListingCount }: Props) {
  const [currentImage, setCurrentImage] = useState(0)
  const [messageSending, setMessageSending] = useState(false)
  const router = useRouter()

  const images = (listing.listing_images || []).sort((a, b) => a.position - b.position)
  const seller = listing.profiles
  const isOwner = userId === listing.seller_id
  const isLiked = listing.likes?.some((like) => like.user_id === userId) ?? false

  async function handleMessageSeller() {
    if (!userId) {
      router.push(`/login?redirect=/listing/${listing.id}`)
      return
    }

    setMessageSending(true)
    const supabase = createClient()

    // Check if conversation already exists
    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('buyer_id', userId)
      .single()

    if (existing) {
      router.push(`/messages/${existing.id}`)
      return
    }

    // Create new conversation
    const { data: conversation, error } = await supabase
      .from('conversations')
      .insert({
        listing_id: listing.id,
        buyer_id: userId,
        seller_id: listing.seller_id,
      })
      .select()
      .single()

    if (error) {
      setMessageSending(false)
      return
    }

    router.push(`/messages/${conversation.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto bg-white min-h-screen">
      {/* Back button */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-100">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => router.back()} className="text-stone-600 hover:text-stone-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            {isOwner && (
              <Link
                href={`/edit/${listing.id}`}
                className="text-sm font-medium text-amber-700 hover:underline"
              >
                Edit
              </Link>
            )}
            {userId && (
              <LikeButton listingId={listing.id} userId={userId} initialLiked={isLiked} size="md" />
            )}
          </div>
        </div>
      </div>

      {/* Image gallery */}
      <div className="relative aspect-square bg-stone-100">
        {images.length > 0 ? (
          <>
            <Image
              src={images[currentImage].image_url}
              alt={listing.title}
              fill
              sizes="(max-width: 672px) 100vw, 672px"
              className="object-cover"
              priority
            />
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i === currentImage ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-300">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-20 h-20">
              <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.97.97a.75.75 0 1 1-1.06 1.06l-5.16-5.159a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="px-4 py-4 space-y-4">
        <div>
          <div className="flex items-start justify-between">
            <h1 className="text-xl font-semibold text-stone-900">{listing.title}</h1>
            <p className="text-xl font-bold text-amber-800 ml-4 flex-shrink-0">{formatPrice(listing.price)}</p>
          </div>
          <div className="flex items-center gap-2 mt-1 text-sm text-stone-500">
            <span>{getCategoryLabel(listing.category)}</span>
            <span>&middot;</span>
            <span>{getConditionLabel(listing.condition)}</span>
            {listing.size && (
              <>
                <span>&middot;</span>
                <span>Size {listing.size}</span>
              </>
            )}
          </div>
          {listing.brand && (
            <p className="text-sm text-stone-600 mt-1">Brand: {listing.brand}</p>
          )}
        </div>

        {listing.description && (
          <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
        )}

        <div className="flex items-center gap-1 text-sm text-stone-400">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
          </svg>
          <span>{listing.location}</span>
          <span className="ml-2">&middot;</span>
          <span className="ml-2">{timeAgo(listing.created_at)}</span>
        </div>

        {/* Seller card */}
        {seller && (
          <Link
            href={`/profile/${seller.username}`}
            className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-semibold flex-shrink-0">
              {seller.avatar_url ? (
                <Image src={seller.avatar_url} alt={seller.display_name || seller.username} width={40} height={40} className="rounded-full object-cover" />
              ) : (
                seller.username.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-900 truncate">{seller.display_name || seller.username}</p>
              <p className="text-xs text-stone-500">{seller.location || 'Philippines'} &middot; {sellerListingCount} listing{sellerListingCount !== 1 ? 's' : ''}</p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-stone-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </Link>
        )}

        {/* Message seller button */}
        {!isOwner && (
          <button
            onClick={handleMessageSeller}
            disabled={messageSending}
            className="w-full bg-amber-700 text-white py-3 rounded-lg font-medium hover:bg-amber-800 transition-colors disabled:opacity-50"
          >
            {messageSending ? 'Opening chat...' : 'Message Seller'}
          </button>
        )}
      </div>

      {/* Related listings */}
      {related.length > 0 && (
        <div className="px-4 py-6 border-t border-stone-100">
          <h2 className="text-lg font-semibold text-stone-900 mb-3">More like this</h2>
          <ListingGrid listings={related} userId={userId} />
        </div>
      )}
    </div>
  )
}
