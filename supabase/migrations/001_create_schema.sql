-- Ukay MVP Schema Migration
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- Users / seller profiles
create table profiles (
  id uuid primary key references auth.users(id),
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  location text,
  is_seller boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Listings
create table listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references profiles(id) not null,
  title text not null,
  description text,
  price numeric not null,
  category text not null,
  condition text not null,
  size text,
  brand text,
  location text not null,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Listing images (up to 5 per listing)
create table listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade not null,
  image_url text not null,
  position integer not null,
  created_at timestamptz default now()
);

-- Likes / saves
create table likes (
  user_id uuid references profiles(id) not null,
  listing_id uuid references listings(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (user_id, listing_id)
);

-- Follows
create table follows (
  follower_id uuid references profiles(id) not null,
  following_id uuid references profiles(id) not null,
  created_at timestamptz default now(),
  primary key (follower_id, following_id)
);

-- Chat conversations
create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id),
  buyer_id uuid references profiles(id) not null,
  seller_id uuid references profiles(id) not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(listing_id, buyer_id)
);

-- Chat messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade not null,
  sender_id uuid references profiles(id) not null,
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Indexes
create index idx_listings_seller_id on listings(seller_id);
create index idx_listings_category on listings(category);
create index idx_listings_status on listings(status);
create index idx_listings_location on listings(location);
create index idx_listings_created_at on listings(created_at desc);
create index idx_messages_conversation on messages(conversation_id, created_at);
create index idx_likes_listing on likes(listing_id);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table listings enable row level security;
alter table listing_images enable row level security;
alter table likes enable row level security;
alter table follows enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;

-- RLS Policies

-- Profiles: anyone can read, only own user can update
create policy "Profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Listings: anyone can read active listings, only seller can manage own
create policy "Active listings are viewable by everyone" on listings for select using (status = 'active' or seller_id = auth.uid());
create policy "Sellers can insert own listings" on listings for insert with check (auth.uid() = seller_id);
create policy "Sellers can update own listings" on listings for update using (auth.uid() = seller_id);
create policy "Sellers can delete own listings" on listings for delete using (auth.uid() = seller_id);

-- Listing images: same as listings
create policy "Listing images are viewable by everyone" on listing_images for select using (true);
create policy "Sellers can insert listing images" on listing_images for insert with check (
  exists (select 1 from listings where id = listing_id and seller_id = auth.uid())
);
create policy "Sellers can delete listing images" on listing_images for delete using (
  exists (select 1 from listings where id = listing_id and seller_id = auth.uid())
);

-- Likes: authenticated users can manage own
create policy "Likes are viewable by everyone" on likes for select using (true);
create policy "Users can insert own likes" on likes for insert with check (auth.uid() = user_id);
create policy "Users can delete own likes" on likes for delete using (auth.uid() = user_id);

-- Follows: authenticated users can manage own
create policy "Follows are viewable by everyone" on follows for select using (true);
create policy "Users can insert own follows" on follows for insert with check (auth.uid() = follower_id);
create policy "Users can delete own follows" on follows for delete using (auth.uid() = follower_id);

-- Conversations: only participants can see
create policy "Participants can view conversations" on conversations for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Buyers can create conversations" on conversations for insert with check (auth.uid() = buyer_id);

-- Messages: only conversation participants can read/write
create policy "Participants can view messages" on messages for select using (
  exists (select 1 from conversations where id = conversation_id and (buyer_id = auth.uid() or seller_id = auth.uid()))
);
create policy "Participants can send messages" on messages for insert with check (
  auth.uid() = sender_id and
  exists (select 1 from conversations where id = conversation_id and (buyer_id = auth.uid() or seller_id = auth.uid()))
);
create policy "Recipients can mark messages as read" on messages for update using (
  exists (select 1 from conversations where id = conversation_id and (buyer_id = auth.uid() or seller_id = auth.uid()))
);

-- Storage bucket for listing images
insert into storage.buckets (id, name, public) values ('listings', 'listings', true);

-- Storage policies
create policy "Anyone can view listing images" on storage.objects for select using (bucket_id = 'listings');
create policy "Authenticated users can upload listing images" on storage.objects for insert with check (bucket_id = 'listings' and auth.role() = 'authenticated');
create policy "Users can delete own listing images" on storage.objects for delete using (bucket_id = 'listings' and auth.uid()::text = (storage.foldername(name))[1]);

-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to auto-create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
