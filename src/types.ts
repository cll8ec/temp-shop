export interface Category {
  id: number;
  salla_id: number;
  name: string;
  slug: string;
  parent_id?: number | null;
  image?: string;
}

export interface ProductVariant {
  id: number;
  name: string;
  price: number;
  stock: number;
  sku: string;
}

export interface ProductOption {
  id: number;
  name: string;
  type: 'select' | 'radio' | 'color';
  values: string[];
}

export interface Product {
  id: number;
  salla_id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock: number;
  category_slug: string;
  image_url: string;
  images?: string[];
  is_active: boolean;
  rating?: number;
  reviews_count?: number;
  variants?: ProductVariant[];
  options?: ProductOption[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: ProductVariant;
  selectedOptions?: Record<string, string>;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  salla_order_id: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: OrderItem[];
  total_amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  payment_url?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'customer';
  is_admin: boolean;
  created_at: string;
}
