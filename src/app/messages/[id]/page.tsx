import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import ChatClient from '@/components/ChatClient'

type Props = { params: Promise<{ id: string }> }

export default async function ChatPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: conversation } = await supabase
    .from('conversations')
    .select(`
      *,
      listings(id, title, price, listing_images(image_url, position)),
      buyer:profiles!conversations_buyer_id_fkey(id, username, display_name, avatar_url),
      seller:profiles!conversations_seller_id_fkey(id, username, display_name, avatar_url)
    `)
    .eq('id', id)
    .single()

  if (!conversation) notFound()
  if (conversation.buyer_id !== user.id && conversation.seller_id !== user.id) redirect('/messages')

  // Get messages
  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true })

  // Mark unread messages as read
  await supabase
    .from('messages')
    .update({ read: true })
    .eq('conversation_id', id)
    .neq('sender_id', user.id)
    .eq('read', false)

  return (
    <ChatClient
      conversation={conversation}
      initialMessages={messages || []}
      userId={user.id}
    />
  )
}
