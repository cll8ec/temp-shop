export interface Category {
  id: number;
  salla_id: number;
  name: string;
  slug: string;
  icon: string;
  image: string;
}

export interface Product {
  id: number;
  salla_id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  sale_price?: number;
  stock: number;
  category_id: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  thumbnail_url: string;
  images: string[];
  reviews_avg_rating: number;
  reviews_count: number;
  is_featured?: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  is_admin?: boolean;
  created_at: string;
}

export interface OrderItem {
  id?: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
  thumbnail_url?: string;
}

export interface Order {
  id: number;
  number: string;
  salla_order_id: string;
  customer_id?: number;
  shipping_name: string;
  shipping_email: string;
  shipping_phone: string;
  shipping_city: string;
  shipping_address: string;
  payment_method: string;
  items: OrderItem[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: {
    value: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    label: string;
    color: 'warning' | 'info' | 'success' | 'danger';
  };
  tracking_id?: string;
  courier?: string;
  created_at: string;
}

export const INITIAL_CATEGORIES: Category[] = [
  { id: 1, salla_id: 101, name: "السلاسل", slug: "chains", icon: "📿", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80" },
  { id: 2, salla_id: 102, name: "الأساور", slug: "bracelets", icon: "💫", image: "https://images.unsplash.com/photo-1611591475165-27a1a0172e29?auto=format&fit=crop&w=600&q=80" },
  { id: 3, salla_id: 103, name: "الخواتم", slug: "rings", icon: "💍", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80" },
  { id: 4, salla_id: 104, name: "الفساتين", slug: "dresses", icon: "👗", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80" },
  { id: 5, salla_id: 105, name: "بوكسات الهدايا", slug: "gift-boxes", icon: "🎁", image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80" },
  { id: 6, salla_id: 106, name: "السبح", slug: "rosaries", icon: "📿", image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80" }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    salla_id: 1001,
    slug: "sapphire-luxury-set",
    name: "طقم الفخامة الزفير الملكي",
    description: "مطلي بالذهب عيار 18 مع حجر زركون نقي وتغليف مخملي فاخر مناسب للإهداء والمناسبات السعيدة.",
    price: 350,
    sale_price: 280,
    stock: 14,
    category_id: 1,
    category: { id: 1, name: "السلاسل", slug: "chains" },
    thumbnail_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 4.9,
    reviews_count: 84,
    is_featured: true
  },
  {
    id: 2,
    salla_id: 1002,
    slug: "royal-emerald-pendant",
    name: "قلادة الزمرد الملكي الفاخرة",
    description: "سلسلة مميزة مطلية بذهب عيار 21 مرصعة بالأحجار الخضراء اللامعة مع علبة خاصة محفورة بحرف ميرال.",
    price: 240,
    sale_price: 195,
    stock: 8,
    category_id: 1,
    category: { id: 1, name: "السلاسل", slug: "chains" },
    thumbnail_url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 4.8,
    reviews_count: 52,
    is_featured: true
  },
  {
    id: 3,
    salla_id: 1003,
    slug: "pearl-gold-bracelet",
    name: "سوار اللؤلؤ الطبيعي والذهب",
    description: "سوار فاخر يدمج بين حبات اللؤلؤ الزراعي الطبيعي والتطعيم بالذهب الوردي عالي الجودة.",
    price: 180,
    stock: 22,
    category_id: 2,
    category: { id: 2, name: "الأساور", slug: "bracelets" },
    thumbnail_url: "https://images.unsplash.com/photo-1611591475165-27a1a0172e29?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1611591475165-27a1a0172e29?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 5.0,
    reviews_count: 36,
    is_featured: true
  },
  {
    id: 4,
    salla_id: 1004,
    slug: "diamond-style-ring",
    name: "خاتم سوليتير الأناقة بأسلوب الألماس",
    description: "خاتم صُمم بدقة متناهية من الفضة الاسترلينية 925 المطلي بطلاء الروديوم الثمين.",
    price: 210,
    sale_price: 165,
    stock: 4,
    category_id: 3,
    category: { id: 3, name: "الخواتم", slug: "rings" },
    thumbnail_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 4.7,
    reviews_count: 41,
    is_featured: true
  },
  {
    id: 5,
    salla_id: 1005,
    slug: "evening-velvet-dress",
    name: "فستان السهرة المخملي الأسود",
    description: "فستان أنيق بقصّة ميرال الخاصة وقماش المخمل الأسباني الناعم مع كسر راقية على الأكتاف.",
    price: 650,
    sale_price: 520,
    stock: 6,
    category_id: 4,
    category: { id: 4, name: "الفساتين", slug: "dresses" },
    thumbnail_url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 4.9,
    reviews_count: 67,
    is_featured: true
  },
  {
    id: 6,
    salla_id: 1006,
    slug: "royal-luxury-giftbox",
    name: "بوكس الإهداء الملكي المخملي",
    description: "بوكس متكامل يحتوي على سلسال بالاسم حسب الطلب + عطر فاخر + كرت إهداء شخصي مطبوع.",
    price: 420,
    sale_price: 360,
    stock: 10,
    category_id: 5,
    category: { id: 5, name: "بوكسات الهدايا", slug: "gift-boxes" },
    thumbnail_url: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 5.0,
    reviews_count: 98,
    is_featured: true
  },
  {
    id: 7,
    salla_id: 1007,
    slug: "amber-rosary",
    name: "سبحة الكهرومان الأصلي المطعّمة بالفضة",
    description: "سبحة فاخرة من الكهرمان الطبيعي بخرز خراطة يدوية وشراشيب فضة عيار 925.",
    price: 390,
    stock: 0,
    category_id: 6,
    category: { id: 6, name: "السبح", slug: "rosaries" },
    thumbnail_url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80"
    ],
    reviews_avg_rating: 4.8,
    reviews_count: 29,
    is_featured: false
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 1,
    name: "مدير متجر ميرال",
    email: "admin@miral.sa",
    phone: "0500000000",
    role: "admin",
    is_admin: true,
    created_at: "2026-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    name: "محمد العتيبي (عميل)",
    email: "mohamed@example.com",
    phone: "0551234567",
    role: "customer",
    is_admin: false,
    created_at: "2026-02-10T00:00:00.000Z"
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 101,
    number: "90214",
    salla_order_id: "SALLA-849201",
    customer_id: 2,
    shipping_name: "محمد العتيبي",
    shipping_email: "mohamed@example.com",
    shipping_phone: "0551234567",
    shipping_city: "الرياض",
    shipping_address: "طريق الملك فهد، حي الصحافة، الرياض",
    payment_method: "بطاقة مدى / ابل باي",
    items: [
      { product_id: 1, product_name: "طقم الفخامة الزفير الملكي", quantity: 1, price: 280, thumbnail_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80" }
    ],
    subtotal: 280,
    shipping_fee: 0,
    total: 280,
    status: {
      value: "processing",
      label: "جاري التجهيز",
      color: "info"
    },
    tracking_id: "TRK-90214-SA",
    courier: "أرامكس",
    created_at: "2026-08-12T14:20:00.000Z"
  }
];

export const INITIAL_SETTINGS = {
  store_name: "متجر ميرال - الحلي والهدايا",
  store_phone: "+966 50 000 0000",
  store_email: "support@miral.sa",
  salla_merchant: "ميرال للتجارة (Miral Merchant)",
  shipping_fee: 25,
  free_shipping_min: 250
};
