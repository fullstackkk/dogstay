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
  ad?: Ad;
  sender?: User;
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
  author?: User;
}

// API types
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

// Telegram types
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        initData: string;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
            photo_url?: string;
          };
        };
        setHeaderColor: (color: string) => void;
        setBackgroundColor: (color: string) => void;
        showAlert: (message: string) => void;
        showConfirm: (message: string, callback: (confirmed: boolean) => void) => void;
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
        };
        MainButton: {
          text: string;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
          setParams: (params: { text?: string; color?: string; text_color?: string }) => void;
        };
        BackButton: {
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        openTelegramLink: (url: string) => void;
        openLink: (url: string) => void;
      };
    };
  }
}

