'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, CONDITIONS, LOCATIONS, getCategoryLabel } from '@/lib/types'
import ImageUpload from './ImageUpload'
import imageCompression from 'browser-image-compression'

type Props = {
  defaultLocation: string
  initialData?: {
    id: string
    title: string
    description: string
    price: number
    category: string
    condition: string
    size: string
    brand: string
    location: string
    existingImages: { id: string; image_url: string; position: number }[]
  }
}

export default function SellFormClient({ defaultLocation, initialData }: Props) {
  const isEditing = !!initialData
  const router = useRouter()

  const [title, setTitle] = useState(initialData?.title || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [price, setPrice] = useState(initialData?.price?.toString() || '')
  const [category, setCategory] = useState(initialData?.category || '')
  const [condition, setCondition] = useState(initialData?.condition || '')
  const [size, setSize] = useState(initialData?.size || '')
  const [brand, setBrand] = useState(initialData?.brand || '')
  const [location, setLocation] = useState(initialData?.location || defaultLocation)

  const [images, setImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState(initialData?.existingImages || [])
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalImages = images.length + existingImages.length - removedImageIds.length

  function handleRemoveExisting(imageId: string) {
    setRemovedImageIds((prev) => [...prev, imageId])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (totalImages === 0) {
      setError('Please add at least one image')
      return
    }

    if (!category) {
      setError('Please select a category')
      return
    }

    if (!condition) {
      setError('Please select a condition')
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      if (isEditing) {
        // Update listing
        const { error: updateError } = await supabase
          .from('listings')
          .update({
            title,
            description,
            price: Number(price),
            category,
            condition,
            size: size || null,
            brand: brand || null,
            location,
            updated_at: new Date().toISOString(),
          })
          .eq('id', initialData.id)

        if (updateError) throw updateError

        // Remove deleted images
        for (const imageId of removedImageIds) {
          await supabase.from('listing_images').delete().eq('id', imageId)
        }

        // Upload new images
        const remainingExisting = existingImages.filter((img) => !removedImageIds.includes(img.id))
        let position = remainingExisting.length

        for (const file of images) {
          const compressed = await imageCompression(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1200,
            useWebWorker: true,
          })

          const fileName = `${user.id}/${initialData.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.webp`
          const { error: uploadError } = await supabase.storage
            .from('listings')
            .upload(fileName, compressed, { contentType: 'image/webp' })

          if (uploadError) throw uploadError

          const { data: { publicUrl } } = supabase.storage.from('listings').getPublicUrl(fileName)

          await supabase.from('listing_images').insert({
            listing_id: initialData.id,
            image_url: publicUrl,
            position,
          })

          position++
        }

        router.push(`/listing/${initialData.id}`)
        router.refresh()
      } else {
        // Create listing
        const { data: listing, error: insertError } = await supabase
          .from('listings')
          .insert({
            seller_id: user.id,
            title,
            description,
            price: Number(price),
            category,
            condition,
            size: size || null,
            brand: brand || null,
            location,
          })
          .select()
          .single()

        if (insertError) throw insertError

        // Upload images
        for (let i = 0; i < images.length; i++) {
          const compressed = await imageCompression(images[i], {
            maxSizeMB: 1,
            maxWidthOrHeight: 1200,
            useWebWorker: true,
          })

          const fileName = `${user.id}/${listing.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.webp`
          const { error: uploadError } = await supabase.storage
            .from('listings')
            .upload(fileName, compressed, { contentType: 'image/webp' })

          if (uploadError) throw uploadError

          const { data: { publicUrl } } = supabase.storage.from('listings').getPublicUrl(fileName)

          await supabase.from('listing_images').insert({
            listing_id: listing.id,
            image_url: publicUrl,
            position: i,
          })
        }

        // Mark user as seller
        await supabase
          .from('profiles')
          .update({ is_seller: true })
          .eq('id', user.id)

        router.push(`/listing/${listing.id}`)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Image upload */}
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">
          Photos ({totalImages}/5)
        </label>
        <ImageUpload
          images={images}
          onChange={setImages}
          existingImages={existingImages.filter((img) => !removedImageIds.includes(img.id))}
          onRemoveExisting={handleRemoveExisting}
          maxImages={5}
        />
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-stone-700 mb-1">Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={100}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
          placeholder="e.g. Vintage Levi's Denim Jacket"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-stone-700 mb-1">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white resize-none"
          placeholder="Describe the item — fit, flaws, measurements..."
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-stone-700 mb-1">Price (₱)</label>
          <input
            id="price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min="1"
            className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
            placeholder="150"
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-stone-700 mb-1">Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
          >
            <option value="">Select</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{getCategoryLabel(c)}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="condition" className="block text-sm font-medium text-stone-700 mb-1">Condition</label>
          <select
            id="condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
          >
            <option value="">Select</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="size" className="block text-sm font-medium text-stone-700 mb-1">Size (optional)</label>
          <input
            id="size"
            type="text"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
            placeholder="M, L, 28, etc."
          />
        </div>
      </div>

      <div>
        <label htmlFor="brand" className="block text-sm font-medium text-stone-700 mb-1">Brand (optional)</label>
        <input
          id="brand"
          type="text"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
          placeholder="e.g. Nike, Uniqlo, Zara"
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-stone-700 mb-1">Location</label>
        <select
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
          className="w-full px-3 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-white"
        >
          <option value="">Select your area</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-amber-700 text-white py-3 rounded-lg font-medium hover:bg-amber-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading
          ? (isEditing ? 'Saving...' : 'Publishing...')
          : (isEditing ? 'Save Changes' : 'Publish Listing')
        }
      </button>
    </form>
  )
}
