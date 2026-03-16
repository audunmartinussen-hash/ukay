import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProfileClient from '@/components/ProfileClient'
import type { Metadata } from 'next'

type Props = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, username, bio')
    .eq('username', username)
    .single()

  if (!profile) return { title: 'User not found' }

  return {
    title: `${profile.display_name || profile.username} — Ukay`,
    description: profile.bio || `Check out ${profile.display_name || profile.username}'s shop on Ukay`,
  }
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  // Get listings
  const { data: listings } = await supabase
    .from('listings')
    .select('*, listing_images(*), likes(*)')
    .eq('seller_id', profile.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  // Get follower/following counts
  const { count: followerCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('following_id', profile.id)

  const { count: followingCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_id', profile.id)

  // Check if current user follows this profile
  let isFollowing = false
  if (user && user.id !== profile.id) {
    const { data: follow } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', user.id)
      .eq('following_id', profile.id)
      .single()
    isFollowing = !!follow
  }

  return (
    <ProfileClient
      profile={profile}
      listings={listings || []}
      followerCount={followerCount || 0}
      followingCount={followingCount || 0}
      isFollowing={isFollowing}
      isOwnProfile={user?.id === profile.id}
      userId={user?.id || null}
    />
  )
}
