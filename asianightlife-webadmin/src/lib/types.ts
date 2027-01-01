export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'Admin' | 'Member' | 'Guest';
  joinDate: string;
};

export type Employee = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  department: 'Human Resources' | 'Engineering' | 'Marketing' | 'Sales' | 'Operations' | 'Finance';
  jobTitle: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other'; // Updated to match asianightlife schema
  address?: string;
  startDate: string;
  // New fields from asianightlife schema
  full_name?: string; // Preferred field name from asianightlife
  user_id?: string; // Link to auth user
  referral_code?: string; // Employee referral code
  created_at?: string; // Timestamp when employee was created
  updated_at?: string; // Timestamp when employee was last updated
};

export type DJ = {
  id: string;
  avatar: string;            // Required for ManageableEntity constraint
  // Asianightlife fields
  name: string;              // DJ name (from asianightlife)
  image_url?: string;        // Image URL
  bio?: string;              // Biography
  genres?: string[];         // Array of genres
  country?: string;          // Country
  user_id?: string;          // Link to auth user
  is_active?: boolean;       // Active status
  status?: string;           // Status (active, inactive)
  created_at?: string;       // Timestamp
  votes_count?: number;      // Vote count aggregation

  // Keep existing fields for backward compatibility
  stageName?: string;        // Alias for name
  realName?: string;         // Optional real name
  bookingContact?: string;   // Optional booking contact
  performanceCount?: number; // Alias for votes_count
};

export type BlogPostRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  keywords?: string[];
  category: 'tips' | 'trends' | 'itinerary' | 'culture';
  read_time?: string;
  published_at?: string;
  cover_image?: string;
  cover_image_alt?: string;
  author?: string;
  content: string;
  related_city_slug?: string;
  status?: 'draft' | 'published';
  created_at?: string;
  updated_at?: string;
};

export type Venue = {
  id: string;
  name: string;
  slug?: string;
  main_image_url?: string;
  logo_url?: string | null;
  images?: string[];
  map_embed_url?: string;
  category?: string;
  address?: string;
  price?: string;
  country?: string;
  /** Matches client CountrySelector city ids (e.g. Ho Chi Minh City) */
  city?: string;
  phone?: string;
  hours?: string;
  description?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
};

// A generic type for our entities that have an 'id' and 'avatar'
export type ManageableEntity = { id: string; avatar: string } & Record<string, any>;

export type FormFieldConfig<T> = {
  name: keyof T;
  label: string;
  type: 'text' | 'email' | 'select' | 'date' | 'number';
  placeholder?: string;
  options?: readonly { value: string; label: string }[];
};

export type ColumnConfig<T> = {
  accessor: keyof T;
  header: string;
};

export type AdminUser = {
  id: string;
  username: string;
  password?: string; // Only for form, not stored
  full_name?: string;
  email?: string;
  role: string;
  permissions: Record<string, any>;
  is_active: boolean;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
  avatar?: string; // For ManageableEntity compatibility
};

export type VenueReview = {
  id: string;
  venue_id?: string;
  venue_slug?: string;
  author: string;
  rating: number;
  review_text: string;
  source: 'verified' | 'telegram' | 'user' | 'whatsapp';
  status: 'published' | 'pending' | 'hidden';
  review_date?: string;
  created_at?: string;
  updated_at?: string;
};

export type Booking = {
  id: string;
  full_name?: string;
  phone?: string;
  city_name?: string;
  city_slug?: string;
  venue_id?: string;
  venue_name?: string;
  booking_date?: string;
  booking_time?: string;
  pax?: number;
  referral_code?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  whatsapp_sent?: boolean;
  notes?: string;
  created_at?: string;
  updated_at?: string;
};

export type DJVote = {
  id: string;
  dj_id: number;
  user_id: string;
  dj_name?: string;
  created_at?: string;
};

export type MediaFolder = {
  name: string;
  path: string;
  label?: string;
};

export type MediaFile = {
  name: string;
  path?: string;
  url: string;
  size?: number;
  created_at?: string;
};