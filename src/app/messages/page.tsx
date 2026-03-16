import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ConversationListClient from '@/components/ConversationListClient'

export default async function MessagesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/messages')

  // Get all conversations for the user
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      *,
      listings(title, listing_images(image_url, position)),
      buyer:profiles!conversations_buyer_id_fkey(username, display_name, avatar_url),
      seller:profiles!conversations_seller_id_fkey(username, display_name, avatar_url)
    `)
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order('updated_at', { ascending: false })

  // Get last message and unread count for each conversation
  const conversationsWithMeta = await Promise.all(
    (conversations || []).map(async (conv) => {
      const { data: lastMessage } = await supabase
        .from('messages')
        .select('content, created_at, sender_id')
        .eq('conversation_id', conv.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      const { count: unreadCount } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('conversation_id', conv.id)
        .neq('sender_id', user.id)
        .eq('read', false)

      return {
        ...conv,
        lastMessage,
        unreadCount: unreadCount || 0,
      }
    })
  )

  return (
    <div className="max-w-2xl mx-auto">
      <header className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <h1 className="text-lg font-semibold text-stone-900">Messages</h1>
      </header>

      <ConversationListClient
        conversations={conversationsWithMeta}
        userId={user.id}
      />
    </div>
  )
}
