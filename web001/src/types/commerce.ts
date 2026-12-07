export type CategoryId =
  | 'electronics'
  | 'fashion'
  | 'home-living'
  | 'accessories'
  | 'lifestyle'
  | 'sports'
  | 'beauty';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortDesc: string;
  subcategories: string[];
  featuredCollection: string;
  image?: string;
  illustrationKey?: IllustrationKey;
}

export type IllustrationKey =
  | 'kettle'
  | 'flask'
  | 'desk-clock'
  | 'knit-sweater'
  | 'trainer-shoe'
  | 'desk-stand';

export interface ProductVariant {
  id: string;
  label: string;
  colorName: string;
  colorHex: string;
  sizeOrEdition: string;
  priceDelta: number;
  inStock: boolean;
}

export interface ProductGalleryFrame {
  id: string;
  label: string;
  src?: string;
  illustrationKey?: IllustrationKey;
  cropClass?: string;
  caption: string;
}

export interface ProductReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  title: string;
  body: string;
  verifiedDemo?: boolean;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  subcategory: string;
  collection: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  material: string;
  summary: string;
  description: string;
  image?: string;
  illustrationKey?: IllustrationKey;
  gallery: ProductGalleryFrame[];
  variants: ProductVariant[];
  specs: Array<{ label: string; value: string }>;
  careNotes: string[];
  shippingNote: string;
  returnNote: string;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface PaymentPreference {
  id: string;
  type: 'card' | 'bank' | 'cod';
  label: string;
  detail: string;
  isDefault: boolean;
}

export type OrderStatus = 'Order Placed' | 'Processing' | 'Shipped' | 'Delivered';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  illustrationKey?: IllustrationKey;
}

export interface OrderRecord {
  id: string;
  placedAt: string;
  status: OrderStatus;
  estimatedDelivery: string;
  shippingAddress: SavedAddress;
  deliveryMethod: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  items: OrderItemSnapshot[];
  timeline: Array<{
    stage: OrderStatus;
    date: string;
    note: string;
    completed: boolean;
  }>;
}

export interface EditorialStory {
  id: string;
  kicker: string;
  title: string;
  date: string;
  readTime: string;
  excerpt: string;
  body: string[];
  image: string;
  featuredProductIds: string[];
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  newsletterOptIn: boolean;
  orderAlerts: boolean;
}

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'best-selling'
  | 'highest-rated';

export interface CatalogFilters {
  category: CategoryId | 'all';
  collection: string | 'all';
  query: string;
  brands: string[];
  materials: string[];
  minPrice: number;
  maxPrice: number;
  minRating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  sort: SortOption;
}

export type AccountTab =
  | 'profile'
  | 'orders'
  | 'tracking'
  | 'wishlist'
  | 'addresses'
  | 'payments'
  | 'settings';

export type AppPage = 'home' | 'catalog' | 'product' | 'cart' | 'checkout' | 'account';
