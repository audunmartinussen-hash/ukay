'use client'

import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, timeAgo } from '@/lib/types'
import type { Listing } from '@/lib/types'
import LikeButton from './LikeButton'

type Props = {
  listing: Listing
  userId?: string | null
}

export default function ListingCard({ listing, userId }: Props) {
  const coverImage = listing.listing_images?.find((img) => img.position === 0)
    || listing.listing_images?.[0]

  const isLiked = listing.likes?.some((like) => like.user_id === userId) ?? false

  return (
    <div className="group relative">
      <Link href={`/listing/${listing.id}`} className="block">
        <div className="aspect-[3/4] relative rounded-lg overflow-hidden bg-stone-100">
          {coverImage ? (
            <Image
              src={coverImage.image_url}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-300">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12">
                <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.97.97a.75.75 0 1 1-1.06 1.06l-5.16-5.159a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-3 pt-8">
            <p className="text-white font-semibold text-sm">{formatPrice(listing.price)}</p>
          </div>
        </div>
      </Link>

      {userId && (
        <div className="absolute top-2 right-2 z-10">
          <LikeButton
            listingId={listing.id}
            userId={userId}
            initialLiked={isLiked}
          />
        </div>
      )}

      <Link href={`/listing/${listing.id}`} className="block mt-2">
        <h3 className="text-sm font-medium text-stone-900 truncate">{listing.title}</h3>
        <div className="flex items-center gap-1 mt-0.5">
          <span className="text-xs text-stone-500">{listing.location}</span>
          <span className="text-xs text-stone-300">&middot;</span>
          <span className="text-xs text-stone-400">{timeAgo(listing.created_at)}</span>
        </div>
      </Link>
    </div>
  )
}
