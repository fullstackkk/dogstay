// User types
export interface User {
  id: string;
  tg_id: number;
  username: string | null;
  first_name: string;
  last_name: string | null;
  photo_url: string | null;
  phone: string | null;
  rating: number;
  reviews_count: number;
  created_at: string;
}

export type CreateUserData = Pick<User, 'tg_id' | 'username' | 'first_name' | 'photo_url'> & {
  last_name?: string | null;
};

export type UpdateUserData = Partial<Pick<User, 'first_name' | 'last_name' | 'phone' | 'photo_url'>>;

// Ad types
export type AdType = 'looking' | 'offering';
export type DogSize = 'small' | 'medium' | 'large';

export interface Ad {
  id: string;
  author_id: string;
  type: AdType;
  title: string;
  description: string | null;
  price: number | null;
  date_from: string | null;
  date_to: string | null;
  dog_size: DogSize | null;
  experience: string | null;
  conditions: string | null;
  pet_features: string | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  photos: string[];
  is_active: boolean;
  created_at: string;
  // Joined data
  author?: User;
}

export interface CreateAdData {
  type: AdType;
  title: string;
  description?: string;
  price?: number;
  date_from?: string;
  date_to?: string;
  dog_size?: DogSize;
  experience?: string;
  conditions?: string;
  pet_features?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  photos?: string[];
}

export interface UpdateAdData extends Partial<CreateAdData> {
  is_active?: boolean;
}

export interface AdFilters {
  type?: AdType;
  dog_size?: DogSize;
  price_min?: number;
  price_max?: number;
  date_from?: string;
  date_to?: string;
  latitude?: number;
  longitude?: number;
  radius_km?: number;
  author_id?: string;
  is_active?: boolean;
}

// Application types
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export interface Application {
  id: string;
  ad_id: string;
  sender_id: string;
  message: string | null;
  status: ApplicationStatus;
  created_at: string;
  // Joined data
  ad?: Ad;
  sender?: User;
}

export interface CreateApplicationData {
  ad_id: string;
  message?: string;
}

// Review types
export interface Review {
  id: string;
  application_id: string;
  author_id: string;
  target_id: string;
  rating: number;
  text: string | null;
  created_at: string;
  // Joined data
  author?: User;
  target?: User;
}

export interface CreateReviewData {
  application_id: string;
  target_id: string;
  rating: number;
  text?: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    details?: unknown;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

