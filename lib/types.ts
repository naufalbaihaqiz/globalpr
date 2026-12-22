export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Item {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price_per_day: number;
  stock: number;
  image_path: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface PricingItem {
  name: string;
  price_per_day: number;
  quantity: number;
}

export interface PriceEstimate {
  totalDays: number;
  billableDays: number;
  dailyTotal: number;
  estimatedTotal: number;
}
