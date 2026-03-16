export type Profile = {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  location: string | null
  is_seller: boolean
  created_at: string
  updated_at: string
}

export type Listing = {
  id: string
  seller_id: string
  title: string
  description: string | null
  price: number
  category: string
  condition: string
  size: string | null
  brand: string | null
  location: string
  status: string
  created_at: string
  updated_at: string
  // Joined fields
  listing_images?: ListingImage[]
  profiles?: Profile
  likes?: Like[]
}

export type ListingImage = {
  id: string
  listing_id: string
  image_url: string
  position: number
  created_at: string
}

export type Like = {
  user_id: string
  listing_id: string
  created_at: string
}

export type Follow = {
  follower_id: string
  following_id: string
  created_at: string
}

export type Conversation = {
  id: string
  listing_id: string | null
  buyer_id: string
  seller_id: string
  created_at: string
  updated_at: string
  // Joined fields
  listings?: Listing
  buyer?: Profile
  seller?: Profile
  messages?: Message[]
}

export type Message = {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  read: boolean
  created_at: string
}

export const CATEGORIES = [
  'tops',
  'bottoms',
  'dresses',
  'shoes',
  'bags',
  'accessories',
  'outerwear',
  'other',
] as const

export const CONDITIONS = [
  { value: 'like_new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
] as const

export const LOCATIONS = [
  'Metro Manila',
  'Cebu City',
  'Davao City',
  'Quezon City',
  'Makati',
  'Baguio',
  'Iloilo City',
  'Bacolod',
  'Cagayan de Oro',
  'Zamboanga City',
] as const

export function formatPrice(price: number): string {
  return `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

export function getCategoryLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1)
}

export function getConditionLabel(condition: string): string {
  const found = CONDITIONS.find((c) => c.value === condition)
  return found ? found.label : condition
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
}
