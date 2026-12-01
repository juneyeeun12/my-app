const SUPABASE_URL = 'https://xksltqwmjhmoapnwihcy.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_CM_3IJoG_vgBUTQgx_GGwA_S6nxGiZk';

import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Listing {
  id: string | number;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
}

export const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export async function fetchListings(): Promise<{
  data: Listing[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('listings')
    .select(LISTING_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return { data: (data as Listing[]) ?? [], error: null };
}

export async function insertListing(input: NewListingInput): Promise<{
  data: Listing | null;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('listings')
    .insert([
      {
        title: input.title,
        price_krw: input.price_krw,
        category: input.category,
        seller_name: input.seller_name,
        campus_zone: input.campus_zone,
        urgency_badge: input.urgency_badge,
        image_url: input.image_url,
      },
    ])
    .select(LISTING_COLUMNS)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }
  return { data: data as Listing, error: null };
}
