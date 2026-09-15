/**
 * Shared Zod schemas. Used by:
 *   • apps/api   — request validation (body/query/params)
 *   • apps/web   — checkout + cart forms
 *   • apps/mobile — the same forms, same rules
 *
 * Every schema exports its inferred type alongside it.
 */

import { MAX_CART_ITEM_QUANTITY, MetalType, PaymentProvider } from '@evahhglam/constants';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export const idSchema = z.string().min(1, 'Required');

/** Indian mobile numbers: 10 digits, optional +91 / 0 prefix. */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\s-]?|0)?[6-9]\d{9}$/, 'Enter a valid mobile number');

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email');

/** Indian PIN code. */
export const postalCodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit PIN code');

export const metalTypeSchema = z.nativeEnum(MetalType);
export const paymentProviderSchema = z.nativeEnum(PaymentProvider);

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export const addToCartSchema = z.object({
  productId: idSchema,
  variantId: idSchema.optional().nullable(),
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Add at least one')
    .max(MAX_CART_ITEM_QUANTITY, `Maximum ${MAX_CART_ITEM_QUANTITY} per item`)
    .default(1),
});
export type AddToCartInput = z.infer<typeof addToCartSchema>;

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(MAX_CART_ITEM_QUANTITY),
});
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the recipient name').max(100),
  phone: phoneSchema,
  line1: z.string().trim().min(3, 'Enter a street address').max(200),
  line2: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Enter a city').max(100),
  state: z.string().trim().min(2, 'Select a state').max(100),
  postalCode: postalCodeSchema,
  country: z.string().trim().length(2).default('IN'),
});
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

export const checkoutSchema = z.object({
  email: emailSchema,
  phone: phoneSchema,
  shippingAddress: shippingAddressSchema,
  /** Defaults to the shipping address when omitted. */
  billingAddress: shippingAddressSchema.optional(),
  paymentProvider: paymentProviderSchema.default(PaymentProvider.MOCK),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  /** Anonymous carts identify themselves here; authenticated users omit it. */
  cartId: idSchema.optional(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const createPaymentIntentSchema = z.object({
  orderId: idSchema,
  provider: paymentProviderSchema.optional(),
});
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;

// ---------------------------------------------------------------------------
// Products (admin forms + list filters)
// ---------------------------------------------------------------------------

export const productListQuerySchema = z.object({
  category: z.string().trim().optional(),
  metal: z
    .union([metalTypeSchema, z.array(metalTypeSchema)])
    .optional()
    .transform((v) => (v === undefined ? undefined : Array.isArray(v) ? v : [v])),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  search: z.string().trim().max(100).optional(),
  featured: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === true || v === 'true')),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

const moneySchema = z.coerce.number().min(0).multipleOf(0.01);

export const productFormSchema = z
  .object({
    sku: z.string().trim().min(2).max(40),
    name: z.string().trim().min(2).max(160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens only'),
    description: z.string().trim().min(10),
    shortDescription: z.string().trim().max(200).optional(),
    categoryId: idSchema,
    metalType: metalTypeSchema,
    purity: z.string().trim().max(10).optional(),
    pricingMode: z.enum(['FIXED', 'WEIGHT_BASED']),
    basePrice: moneySchema.optional(),
    weightGrams: z.coerce.number().positive().optional(),
    makingChargePercent: z.coerce.number().min(0).max(100).optional(),
    stoneCharge: moneySchema.optional(),
    compareAtPrice: moneySchema.optional(),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    isNew: z.boolean().default(false),
    tags: z.array(z.string().trim().min(1)).default([]),
  })
  .superRefine((p, ctx) => {
    if (p.pricingMode === 'FIXED' && p.basePrice === undefined) {
      ctx.addIssue({ code: 'custom', path: ['basePrice'], message: 'Fixed-price products need a price' });
    }
    if (p.pricingMode === 'WEIGHT_BASED') {
      if (p.weightGrams === undefined) {
        ctx.addIssue({ code: 'custom', path: ['weightGrams'], message: 'Weight is required' });
      }
      if (p.makingChargePercent === undefined) {
        ctx.addIssue({ code: 'custom', path: ['makingChargePercent'], message: 'Making charge is required' });
      }
      if (!p.purity) {
        ctx.addIssue({ code: 'custom', path: ['purity'], message: 'Purity is required to look up the metal rate' });
      }
    }
  });
export type ProductFormInput = z.infer<typeof productFormSchema>;

// ---------------------------------------------------------------------------
// Auth (used by both clients' sign-in screens)
// ---------------------------------------------------------------------------

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'At least 8 characters'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = loginSchema.extend({
  firstName: z.string().trim().min(1, 'Enter your first name').max(60),
  lastName: z.string().trim().max(60).optional(),
  phone: phoneSchema.optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10, 'Tell us a little more').max(2000),
});
export type ReviewInput = z.infer<typeof reviewSchema>;
