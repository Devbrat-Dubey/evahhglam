/**
 * Shared domain types for Evahhglam.
 *
 * These mirror apps/api/prisma/schema.prisma as they cross the wire — i.e.
 * the JSON the API returns and the web/mobile clients consume:
 *   • Decimal → number
 *   • DateTime → ISO string
 *   • enums → the string-literal unions from @evahhglam/constants
 *
 * Keep entity interfaces flat. Composite "with relations" shapes are named
 * explicitly (e.g. ProductWithDetails) so a client never guesses what's loaded.
 */

import type {
  AddressType,
  MetalType,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  PricingMode,
  UserRole,
} from '@evahhglam/constants';

export type ISODateString = string;
export type Money = number;

// ============================================================================
// Users & addresses
// ============================================================================

export interface User {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** User as returned to the client — never carries passwordHash. */
export type PublicUser = Omit<User, 'isActive'>;

export interface Address {
  id: string;
  userId: string;
  type: AddressType;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// ============================================================================
// Catalogue
// ============================================================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  parentId: string | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
  productCount?: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  categoryId: string;
  metalType: MetalType;
  purity: string | null;

  pricingMode: PricingMode;
  basePrice: Money | null;
  weightGrams: number | null;
  makingChargePercent: number | null;
  stoneCharge: Money | null;
  compareAtPrice: Money | null;

  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  tags: string[];

  ratingAverage: number;
  ratingCount: number;

  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  label: string;
  attributes: Record<string, string>;
  priceOverride: Money | null;
  weightGramsOverride: number | null;
  stockQuantity: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  publicId: string | null;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  width: number | null;
  height: number | null;
  createdAt: ISODateString;
}

/**
 * Resolved sell price for a product/variant *right now*. For WEIGHT_BASED items
 * the breakdown explains how the number was reached; for FIXED it's just price.
 */
export interface PriceBreakdown {
  pricingMode: PricingMode;
  price: Money;
  currency: string;
  weightGrams?: number;
  ratePerGram?: Money;
  metalValue?: Money;
  makingChargePercent?: number;
  makingCharge?: Money;
  stoneCharge?: Money;
  metalRateSnapshotId?: string;
}

/** Product card shape for listings — lean on purpose. */
export interface ProductSummary
  extends Pick<
    Product,
    | 'id'
    | 'sku'
    | 'name'
    | 'slug'
    | 'shortDescription'
    | 'categoryId'
    | 'metalType'
    | 'purity'
    | 'pricingMode'
    | 'compareAtPrice'
    | 'isFeatured'
    | 'isNew'
    | 'ratingAverage'
    | 'ratingCount'
  > {
  price: Money;
  currency: string;
  primaryImage: ProductImage | null;
  category: Pick<Category, 'id' | 'name' | 'slug'>;
}

/** Full product detail page payload. */
export interface ProductWithDetails extends Product {
  category: Pick<Category, 'id' | 'name' | 'slug' | 'parentId'>;
  images: ProductImage[];
  variants: ProductVariant[];
  pricing: PriceBreakdown;
}

// ============================================================================
// Cart
// ============================================================================

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CartItemWithProduct extends CartItem {
  product: ProductSummary;
  variant: ProductVariant | null;
  /** Live unit price at time of fetch — not a purchase snapshot. */
  unitPrice: Money;
  lineTotal: Money;
}

export interface Cart {
  id: string;
  userId: string | null;
  expiresAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CartWithItems extends Cart {
  items: CartItemWithProduct[];
  summary: CartSummary;
}

export interface CartSummary {
  itemCount: number;
  subtotal: Money;
  shippingFee: Money;
  taxAmount: Money;
  discountAmount: Money;
  total: Money;
  currency: string;
}

// ============================================================================
// Orders
// ============================================================================

export interface ShippingSnapshot {
  shippingName: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
}

export interface Order extends ShippingSnapshot {
  id: string;
  orderNumber: string;
  userId: string | null;
  status: OrderStatus;
  email: string;
  phone: string;

  currency: string;
  subtotal: Money;
  shippingFee: Money;
  taxAmount: Money;
  discountAmount: Money;
  total: Money;

  paymentProvider: PaymentProvider | null;
  paymentStatus: PaymentStatus;
  paymentIntentId: string | null;
  paidAt: ISODateString | null;
  notes: string | null;

  placedAt: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/**
 * Immutable order line. `priceAtPurchase` is the unit price frozen at checkout
 * and is the only source of truth for what this line cost.
 */
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string | null;
  productName: string;
  variantLabel: string | null;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  priceAtPurchase: Money;
  lineTotal: Money;
  pricingMode: PricingMode;
  weightGramsAtPurchase: number | null;
  metalRateAtPurchase: Money | null;
  makingChargePercentAtPurchase: number | null;
  metalRateSnapshotId: string | null;
  createdAt: ISODateString;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

// ============================================================================
// Wishlist & reviews
// ============================================================================

export interface Wishlist {
  id: string;
  userId: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface WishlistItem {
  id: string;
  wishlistId: string;
  productId: string;
  createdAt: ISODateString;
}

export interface WishlistWithItems extends Wishlist {
  items: Array<WishlistItem & { product: ProductSummary }>;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  body: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ReviewWithAuthor extends Review {
  author: Pick<PublicUser, 'id' | 'firstName' | 'lastName'>;
}

// ============================================================================
// Metal rates
// ============================================================================

export interface MetalRateSnapshot {
  id: string;
  metalType: MetalType;
  purity: string;
  ratePerGram: Money;
  currency: string;
  source: string;
  effectiveAt: ISODateString;
  createdAt: ISODateString;
}

// ============================================================================
// Payments (provider-agnostic contract)
// ============================================================================

/** What the client needs to complete payment, regardless of provider. */
export interface PaymentIntentResult {
  provider: PaymentProvider;
  /** Provider reference: Stripe PaymentIntent id / Razorpay order id / mock id */
  intentId: string;
  /** Stripe client_secret; Razorpay order id; mock token. */
  clientSecret: string;
  amount: Money;
  currency: string;
  /** Publishable key / key id the client SDK needs. */
  publicKey?: string;
}

// ============================================================================
// API envelope
// ============================================================================

export interface ApiError {
  error: { code: string; message: string; details?: unknown };
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface ProductListFilters {
  category?: string;
  metal?: MetalType | MetalType[];
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  page?: number;
  limit?: number;
}
