/**
 * Shared enums and constants for Evahhglam.
 *
 * These are `as const` objects rather than TS `enum`s so they erase cleanly in
 * every runtime (Next, Metro, tsup) and stay assignable to Prisma's generated
 * string-literal unions. Values must match apps/api/prisma/schema.prisma exactly.
 */

export const OrderStatus = {
  PENDING: 'PENDING',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const MetalType = {
  GOLD: 'GOLD',
  SILVER: 'SILVER',
  PLATINUM: 'PLATINUM',
  DIAMOND: 'DIAMOND',
  GEMSTONE: 'GEMSTONE',
  FASHION: 'FASHION',
} as const;
export type MetalType = (typeof MetalType)[keyof typeof MetalType];

export const PaymentProvider = {
  STRIPE: 'STRIPE',
  RAZORPAY: 'RAZORPAY',
  MOCK: 'MOCK',
} as const;
export type PaymentProvider = (typeof PaymentProvider)[keyof typeof PaymentProvider];

export const PaymentStatus = {
  PENDING: 'PENDING',
  AUTHORIZED: 'AUTHORIZED',
  CAPTURED: 'CAPTURED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const PricingMode = {
  FIXED: 'FIXED',
  WEIGHT_BASED: 'WEIGHT_BASED',
} as const;
export type PricingMode = (typeof PricingMode)[keyof typeof PricingMode];

export const UserRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AddressType = {
  SHIPPING: 'SHIPPING',
  BILLING: 'BILLING',
} as const;
export type AddressType = (typeof AddressType)[keyof typeof AddressType];

// ---------------------------------------------------------------------------
// Display helpers — shared so web and mobile label things identically.
// ---------------------------------------------------------------------------

export const METAL_TYPE_LABELS: Record<MetalType, string> = {
  GOLD: 'Gold',
  SILVER: 'Silver',
  PLATINUM: 'Platinum',
  DIAMOND: 'Diamond',
  GEMSTONE: 'Gemstone',
  FASHION: 'Fashion',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Awaiting payment',
  PAYMENT_FAILED: 'Payment failed',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Being prepared',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

/** Purities we quote rates for, per metal. */
export const METAL_PURITIES: Partial<Record<MetalType, readonly string[]>> = {
  GOLD: ['24K', '22K', '18K', '14K'],
  SILVER: ['999', '925'],
  PLATINUM: ['950'],
};

/** Order statuses from which an order can still be cancelled by the customer. */
export const CANCELLABLE_ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
];

export const DEFAULT_CURRENCY = 'INR';
export const DEFAULT_COUNTRY = 'IN';

/** Free shipping above this subtotal (store currency). */
export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 199;

export const MAX_CART_ITEM_QUANTITY = 10;

/** Header used by anonymous clients to identify their cart. */
export const CART_ID_HEADER = 'x-cart-id';
