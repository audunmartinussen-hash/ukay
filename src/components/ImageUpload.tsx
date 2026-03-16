'use client'

import { useRef } from 'react'
import Image from 'next/image'

type ExistingImage = {
  id: string
  image_url: string
  position: number
}

type Props = {
  images: File[]
  onChange: (images: File[]) => void
  existingImages?: ExistingImage[]
  onRemoveExisting?: (id: string) => void
  maxImages: number
}

export default function ImageUpload({ images, onChange, existingImages = [], onRemoveExisting, maxImages }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const totalCount = images.length + existingImages.length

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    const available = maxImages - totalCount
    const toAdd = files.slice(0, available)
    onChange([...images, ...toAdd])
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleRemoveNew(index: number) {
    onChange(images.filter((_, i) => i !== index))
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {/* Existing images */}
      {existingImages.map((img) => (
        <div key={img.id} className="relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-stone-100">
          <Image
            src={img.image_url}
            alt="Listing image"
            fill
            sizes="96px"
            className="object-cover"
          />
          {onRemoveExisting && (
            <button
              type="button"
              onClick={() => onRemoveExisting(img.id)}
              className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center text-xs hover:bg-black/80"
            >
              &times;
            </button>
          )}
          {img.position === 0 && (
            <span className="absolute bottom-1 left-1 text-[9px] bg-amber-700 text-white px-1.5 py-0.5 rounded">Cover</span>
          )}
        </div>
      ))}

      {/* New images */}
      {images.map((file, i) => (
        <div key={i} className="relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-stone-100">
          <Image
            src={URL.createObjectURL(file)}
            alt={`Upload ${i + 1}`}
            fill
            sizes="96px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={() => handleRemoveNew(i)}
            className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center text-xs hover:bg-black/80"
          >
            &times;
          </button>
          {existingImages.length === 0 && i === 0 && (
            <span className="absolute bottom-1 left-1 text-[9px] bg-amber-700 text-white px-1.5 py-0.5 rounded">Cover</span>
          )}
        </div>
      ))}

      {/* Add button */}
      {totalCount < maxImages && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex-shrink-0 w-24 h-24 rounded-lg border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400 hover:border-amber-600 hover:text-amber-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
          </svg>
          <span className="text-xs mt-1">Add</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />
    </div>
  )
}
