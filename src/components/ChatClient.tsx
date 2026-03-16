'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatPrice, timeAgo } from '@/lib/types'
import type { Message } from '@/lib/types'

type ConversationData = {
  id: string
  listing_id: string | null
  buyer_id: string
  seller_id: string
  listings: {
    id: string
    title: string
    price: number
    listing_images: { image_url: string; position: number }[]
  } | null
  buyer: { id: string; username: string; display_name: string | null; avatar_url: string | null } | null
  seller: { id: string; username: string; display_name: string | null; avatar_url: string | null } | null
}

type Props = {
  conversation: ConversationData
  initialMessages: Message[]
  userId: string
}

export default function ChatClient({ conversation, initialMessages, userId }: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const otherUser = conversation.buyer_id === userId ? conversation.seller : conversation.buyer
  const listingImage = conversation.listings?.listing_images
    ?.sort((a, b) => a.position - b.position)[0]

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Subscribe to new messages
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`conversation:${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const newMsg = payload.new as Message
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev
            return [...prev, newMsg]
          })

          // Mark as read if not from us
          if (newMsg.sender_id !== userId) {
            supabase
              .from('messages')
              .update({ read: true })
              .eq('id', newMsg.id)
              .then()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversation.id, userId])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversation.id,
        sender_id: userId,
        content: newMessage.trim(),
      })
      .select()
      .single()

    if (!error && data) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev
        return [...prev, data]
      })

      // Update conversation timestamp
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversation.id)
    }

    setNewMessage('')
    setSending(false)
  }

  function formatMessageTime(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
  }

  return (
    <div className="max-w-2xl mx-auto bg-white min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-40 border-b border-stone-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => router.push('/messages')} className="text-stone-600 hover:text-stone-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>

          <Link href={`/profile/${otherUser?.username}`} className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-semibold text-sm flex-shrink-0 overflow-hidden">
              {otherUser?.avatar_url ? (
                <Image src={otherUser.avatar_url} alt="" width={32} height={32} className="rounded-full object-cover" />
              ) : (
                otherUser?.username.charAt(0).toUpperCase() || '?'
              )}
            </div>
            <span className="text-sm font-medium text-stone-900 truncate">
              {otherUser?.display_name || otherUser?.username}
            </span>
          </Link>
        </div>

        {/* Listing reference */}
        {conversation.listings && (
          <Link
            href={`/listing/${conversation.listings.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-stone-50 border-t border-stone-100"
          >
            {listingImage && (
              <div className="w-8 h-8 rounded overflow-hidden bg-stone-200 flex-shrink-0">
                <Image src={listingImage.image_url} alt="" width={32} height={32} className="object-cover w-full h-full" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-stone-600 truncate">{conversation.listings.title}</p>
              <p className="text-xs font-medium text-amber-800">{formatPrice(conversation.listings.price)}</p>
            </div>
          </Link>
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-stone-400 py-8">
            Start the conversation! Say hi or ask about the item.
          </p>
        )}

        {messages.map((msg, i) => {
          const isMe = msg.sender_id === userId
          const showTime =
            i === 0 ||
            new Date(msg.created_at).getTime() - new Date(messages[i - 1].created_at).getTime() > 300000

          return (
            <div key={msg.id}>
              {showTime && (
                <p className="text-center text-[10px] text-stone-400 my-2">
                  {timeAgo(msg.created_at)} &middot; {formatMessageTime(msg.created_at)}
                </p>
              )}
              <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
                    isMe
                      ? 'bg-amber-700 text-white rounded-br-md'
                      : 'bg-stone-100 text-stone-900 rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-16 bg-white border-t border-stone-100 px-4 py-3">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 bg-stone-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="w-10 h-10 flex items-center justify-center bg-amber-700 text-white rounded-full disabled:opacity-50 hover:bg-amber-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
