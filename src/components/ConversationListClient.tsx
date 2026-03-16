'use client'

import Link from 'next/link'
import Image from 'next/image'
import { timeAgo } from '@/lib/types'

type ConversationMeta = {
  id: string
  listing_id: string | null
  buyer_id: string
  seller_id: string
  listings: { title: string; listing_images: { image_url: string; position: number }[] } | null
  buyer: { username: string; display_name: string | null; avatar_url: string | null } | null
  seller: { username: string; display_name: string | null; avatar_url: string | null } | null
  lastMessage: { content: string; created_at: string; sender_id: string } | null
  unreadCount: number
}

type Props = {
  conversations: ConversationMeta[]
  userId: string
}

export default function ConversationListClient({ conversations, userId }: Props) {
  if (conversations.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 mx-auto text-stone-300 mb-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
        </svg>
        <p className="text-stone-500">No messages yet</p>
        <p className="text-stone-400 text-sm mt-1">Start a conversation by messaging a seller</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-stone-100">
      {conversations.map((conv) => {
        const otherUser = conv.buyer_id === userId ? conv.seller : conv.buyer
        const listingImage = conv.listings?.listing_images
          ?.sort((a, b) => a.position - b.position)[0]

        return (
          <Link
            key={conv.id}
            href={`/messages/${conv.id}`}
            className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50 transition-colors"
          >
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-semibold flex-shrink-0 overflow-hidden">
              {otherUser?.avatar_url ? (
                <Image src={otherUser.avatar_url} alt="" width={48} height={48} className="rounded-full object-cover" />
              ) : (
                otherUser?.username.charAt(0).toUpperCase() || '?'
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-semibold text-stone-900' : 'font-medium text-stone-900'}`}>
                  {otherUser?.display_name || otherUser?.username || 'Unknown'}
                </p>
                {conv.lastMessage && (
                  <span className="text-xs text-stone-400 ml-2 flex-shrink-0">
                    {timeAgo(conv.lastMessage.created_at)}
                  </span>
                )}
              </div>
              {conv.listings && (
                <p className="text-xs text-amber-700 truncate">{conv.listings.title}</p>
              )}
              {conv.lastMessage && (
                <p className={`text-sm truncate mt-0.5 ${conv.unreadCount > 0 ? 'text-stone-900 font-medium' : 'text-stone-500'}`}>
                  {conv.lastMessage.sender_id === userId ? 'You: ' : ''}
                  {conv.lastMessage.content}
                </p>
              )}
            </div>

            {/* Listing thumbnail + unread badge */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {conv.unreadCount > 0 && (
                <span className="bg-amber-700 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {conv.unreadCount}
                </span>
              )}
              {listingImage && (
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-100">
                  <Image
                    src={listingImage.image_url}
                    alt=""
                    width={40}
                    height={40}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
