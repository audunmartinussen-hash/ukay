'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LOCATIONS } from '@/lib/types'
import type { Profile } from '@/lib/types'
import imageCompression from 'browser-image-compression'
import Image from 'next/image'

type Props = {
  profile: Profile
}

export default function SettingsClient({ profile }: Props) {
  const [displayName, setDisplayName] = useState(profile.display_name || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [location, setLocation] = useState(profile.location || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar_url || '')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setLoading(true)

    try {
      const supabase = createClient()

      let avatarUrl = profile.avatar_url

      if (avatarFile) {
        const compressed = await imageCompression(avatarFile, {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 400,
          useWebWorker: true,
        })

        const fileName = `${profile.id}/avatar-${Date.now()}.webp`
        const { error: uploadError } = await supabase.storage
          .from('listings')
          .upload(fileName, compressed, { contentType: 'image/webp', upsert: true })

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage.from('listings').getPublicUrl(fileName)
        avatarUrl = publicUrl
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio: bio || null,
          location: location || null,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)

      if (updateError) throw updateError

      setSuccess(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-4 py-6 space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>
      )}
      {success && (
        <div className="bg-green-50 text-green-600 text-sm p-3 rounded-lg">Profile updated!</div>
      )}

      {/* Avatar */}
      <div className="flex items-center gap-4">
        <label className="cursor-pointer">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-bold text-2xl overflow-hidden">
            {avatarPreview ? (
              <Image src={avatarPreview} alt="Avatar" width={64} height={64} className="rounded-full object-cover" />
            ) : (
              profile.username.charAt(0).toUpperCase()
            )}
          </div>
          <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
        </label>
        <div>
          <p className="text-sm font-medium text-stone-900">@{profile.username}</p>
          <p className="text-xs text-stone-500">Tap avatar to change</p>
        </div>
      </div>

      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-stone-700 mb-1">Display Name</label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
        />
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-stone-700 mb-1">Bio</label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={300}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white resize-none"
          placeholder="Tell us about yourself or your shop..."
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-stone-700 mb-1">Location</label>
        <select
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
        >
          <option value="">Select your city</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-amber-700 text-white py-2.5 rounded-lg font-medium hover:bg-amber-800 transition-colors disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}
