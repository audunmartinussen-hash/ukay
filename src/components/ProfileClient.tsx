'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Listing } from '@/lib/types'
import ListingGrid from './ListingGrid'

type Props = {
  profile: Profile
  listings: Listing[]
  followerCount: number
  followingCount: number
  isFollowing: boolean
  isOwnProfile: boolean
  userId: string | null
}

export default function ProfileClient({
  profile,
  listings,
  followerCount,
  followingCount,
  isFollowing: initialFollowing,
  isOwnProfile,
  userId,
}: Props) {
  const [following, setFollowing] = useState(initialFollowing)
  const [followers, setFollowers] = useState(followerCount)
  const [toggling, setToggling] = useState(false)
  const router = useRouter()

  async function handleFollowToggle() {
    if (!userId) {
      router.push('/login')
      return
    }

    setToggling(true)
    const supabase = createClient()

    if (following) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', userId)
        .eq('following_id', profile.id)
      setFollowing(false)
      setFollowers((p) => p - 1)
    } else {
      await supabase
        .from('follows')
        .insert({ follower_id: userId, following_id: profile.id })
      setFollowing(true)
      setFollowers((p) => p + 1)
    }

    setToggling(false)
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <header className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-40 px-4 py-3 border-b border-stone-100">
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="text-stone-600 hover:text-stone-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-stone-900">@{profile.username}</h1>
          {isOwnProfile ? (
            <Link href="/settings" className="text-stone-500 hover:text-stone-700">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </Link>
          ) : (
            <div className="w-6" />
          )}
        </div>
      </header>

      {/* Profile info */}
      <div className="px-4 py-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-bold text-2xl flex-shrink-0 overflow-hidden">
            {profile.avatar_url ? (
              <Image src={profile.avatar_url} alt={profile.display_name || profile.username} width={64} height={64} className="rounded-full object-cover" />
            ) : (
              profile.username.charAt(0).toUpperCase()
            )}
          </div>

          <div className="flex-1">
            <h2 className="text-lg font-semibold text-stone-900">{profile.display_name || profile.username}</h2>
            {profile.location && (
              <p className="text-sm text-stone-500">{profile.location}</p>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm text-stone-600 mt-3">{profile.bio}</p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-6 mt-4 text-sm">
          <div>
            <span className="font-semibold text-stone-900">{listings.length}</span>{' '}
            <span className="text-stone-500">listings</span>
          </div>
          <div>
            <span className="font-semibold text-stone-900">{followers}</span>{' '}
            <span className="text-stone-500">followers</span>
          </div>
          <div>
            <span className="font-semibold text-stone-900">{followingCount}</span>{' '}
            <span className="text-stone-500">following</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          {isOwnProfile ? (
            <>
              <Link
                href="/settings"
                className="flex-1 text-center py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors"
              >
                Edit Profile
              </Link>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-500 hover:bg-stone-50 transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={handleFollowToggle}
              disabled={toggling}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                following
                  ? 'border border-stone-300 text-stone-700 hover:bg-stone-50'
                  : 'bg-amber-700 text-white hover:bg-amber-800'
              }`}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Listings */}
      <div className="px-4 pb-6">
        <ListingGrid listings={listings} userId={userId} />
      </div>
    </div>
  )
}
