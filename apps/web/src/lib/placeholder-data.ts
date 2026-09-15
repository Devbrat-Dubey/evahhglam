/**
 * Placeholder catalogue for the storefront.
 *
 * Shapes match exactly what GET /api/products and GET /api/products/:id return
 * (ProductSummary / ProductWithDetails from @evahhglam/types), so swapping this
 * file for real fetches in lib/api.ts is a one-file change. Product ids, slugs,
 * and rates mirror apps/api/src/data/placeholder-catalog.ts.
 */

import { MetalType, PricingMode } from '@evahhglam/constants';
import type {
  CategoryNode,
  MetalRateSnapshot,
  PriceBreakdown,
  ProductImage,
  ProductSummary,
  ProductVariant,
  ProductWithDetails,
} from '@evahhglam/types';

const NOW = '2026-09-15T00:00:00.000Z';

// ---------------------------------------------------------------------------
// Metal rates (INR / gram) — same mock values the API serves
// ---------------------------------------------------------------------------

export const METAL_RATES: MetalRateSnapshot[] = [
  { id: 'rate_g24', metalType: MetalType.GOLD, purity: '24K', ratePerGram: 9840, currency: 'INR', source: 'mock', effectiveAt: NOW, createdAt: NOW },
  { id: 'rate_g22', metalType: MetalType.GOLD, purity: '22K', ratePerGram: 9020, currency: 'INR', source: 'mock', effectiveAt: NOW, createdAt: NOW },
  { id: 'rate_g18', metalType: MetalType.GOLD, purity: '18K', ratePerGram: 7380, currency: 'INR', source: 'mock', effectiveAt: NOW, createdAt: NOW },
  { id: 'rate_s925', metalType: MetalType.SILVER, purity: '925', ratePerGram: 118, currency: 'INR', source: 'mock', effectiveAt: NOW, createdAt: NOW },
];

const rateFor = (metal: MetalType, purity: string | null) =>
  METAL_RATES.find((r) => r.metalType === metal && r.purity === purity) ?? null;

/** Mirrors apps/api/src/common/pricing.ts — goes away once the web fetches from the API. */
function price(p: RawProduct, variant: ProductVariant | null): PriceBreakdown {
  const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  if (p.pricingMode === PricingMode.FIXED) {
    return { pricingMode: PricingMode.FIXED, price: round(variant?.priceOverride ?? p.basePrice ?? 0), currency: 'INR' };
  }
  const rate = rateFor(p.metalType, p.purity);
  if (!rate) return { pricingMode: PricingMode.WEIGHT_BASED, price: 0, currency: 'INR' };
  const weightGrams = variant?.weightGramsOverride ?? p.weightGrams ?? 0;
  const makingChargePercent = p.makingChargePercent ?? 0;
  const metalValue = round(weightGrams * rate.ratePerGram);
  const makingCharge = round(metalValue * (makingChargePercent / 100));
  const stoneCharge = p.stoneCharge ?? 0;
  return {
    pricingMode: PricingMode.WEIGHT_BASED,
    price: round(metalValue + makingCharge + stoneCharge),
    currency: 'INR',
    weightGrams,
    ratePerGram: rate.ratePerGram,
    metalValue,
    makingChargePercent,
    makingCharge,
    stoneCharge,
    metalRateSnapshotId: rate.id,
  };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

const img = (label: string, bg = 'F7F2E9', fg = 'B08D57', size = '900x1100') =>
  `https://placehold.co/${size}/${bg}/${fg}.jpg?text=${encodeURIComponent(label)}&font=playfair-display`;

const cat = (
  id: string,
  name: string,
  slug: string,
  description: string,
  parentId: string | null,
  sortOrder: number,
  palette: [string, string],
): CategoryNode => ({
  id,
  name,
  slug,
  description,
  imageUrl: img(name, palette[0], palette[1], '1200x1500'),
  sortOrder,
  isActive: true,
  parentId,
  createdAt: NOW,
  updatedAt: NOW,
  children: [],
});

const GOLD: [string, string] = ['EFE3D0', '8A6D3F'];
const DIAMOND: [string, string] = ['F5F3F0', '4A443B'];
const SILVER: [string, string] = ['EEEDEA', '6B655C'];

const flatCategories: CategoryNode[] = [
  cat('cat_gold', 'Gold', 'gold', 'Hallmarked 22K and 18K gold, priced daily on the live rate.', null, 1, GOLD),
  cat('cat_diamond', 'Diamond & Gemstone', 'diamond', 'Certified diamonds and natural gemstones set in 18K gold.', null, 2, DIAMOND),
  cat('cat_silver', 'Silver & Fashion', 'silver', '925 sterling silver and everyday fashion pieces.', null, 3, SILVER),
  cat('cat_gold_rings', 'Rings', 'gold-rings', 'Bands, cocktail and stackable rings.', 'cat_gold', 1, GOLD),
  cat('cat_gold_necklaces', 'Necklaces', 'gold-necklaces', 'Chains, pendants and statement necklaces.', 'cat_gold', 2, GOLD),
  cat('cat_gold_bangles', 'Bangles', 'gold-bangles', 'Classic and contemporary bangles.', 'cat_gold', 3, GOLD),
  cat('cat_gold_earrings', 'Earrings', 'gold-earrings', 'Studs, jhumkas and drops.', 'cat_gold', 4, GOLD),
  cat('cat_diamond_rings', 'Rings', 'diamond-rings', 'Solitaires, halos and eternity bands.', 'cat_diamond', 1, DIAMOND),
  cat('cat_diamond_pendants', 'Pendants', 'diamond-pendants', 'Delicate diamond and gemstone pendants.', 'cat_diamond', 2, DIAMOND),
  cat('cat_diamond_earrings', 'Earrings', 'diamond-earrings', 'Studs and drops with certified stones.', 'cat_diamond', 3, DIAMOND),
  cat('cat_silver_chains', 'Chains & Necklaces', 'silver-chains', 'Sterling chains and layering necklaces.', 'cat_silver', 1, SILVER),
  cat('cat_silver_bracelets', 'Bracelets', 'silver-bracelets', 'Cuffs, bangles and charm bracelets.', 'cat_silver', 2, SILVER),
  cat('cat_silver_earrings', 'Earrings', 'silver-earrings', 'Hoops, studs and everyday drops.', 'cat_silver', 3, SILVER),
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

interface RawProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  metalType: MetalType;
  purity: string | null;
  pricingMode: PricingMode;
  basePrice: number | null;
  weightGrams: number | null;
  makingChargePercent: number | null;
  stoneCharge: number | null;
  compareAtPrice: number | null;
  isFeatured: boolean;
  isNew: boolean;
  tags: string[];
  ratingAverage: number;
  ratingCount: number;
  palette: [string, string];
  variants: Array<{ label: string; attributes: Record<string, string>; stock: number; isDefault?: boolean; weightGramsOverride?: number }>;
}

const ringSizes = (sizes: string[], stock = 4) =>
  sizes.map((s, i) => ({ label: `Size ${s}`, attributes: { ringSize: s }, stock, isDefault: i === Math.floor(sizes.length / 2) }));
const lengths = (inches: string[], stock = 6) =>
  inches.map((l, i) => ({ label: `${l} inch`, attributes: { chainLength: `${l}in` }, stock, isDefault: i === 0 }));
const single = (stock = 8) => [{ label: 'Standard', attributes: {}, stock, isDefault: true }];

const raw: RawProduct[] = [
  // ---- Gold (weight-based) ----
  { id: 'prod_aurelia_bangle', sku: 'EVG-G-BNG-001', name: 'Aurelia Twist Bangle', slug: 'aurelia-twist-bangle', description: 'A single rope of 22K gold twisted into a seamless bangle. Hand-finished with a soft satin polish so it catches light without shouting. Hallmarked by BIS.', shortDescription: 'Seamless twisted 22K bangle, satin finish.', categoryId: 'cat_gold_bangles', metalType: MetalType.GOLD, purity: '22K', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 18.5, makingChargePercent: 12, stoneCharge: null, compareAtPrice: null, isFeatured: true, isNew: false, tags: ['bangle', 'everyday', 'hallmarked'], ratingAverage: 4.8, ratingCount: 31, palette: GOLD,
    variants: [{ label: '2.4', attributes: { bangleSize: '2.4' }, stock: 3, isDefault: true }, { label: '2.6', attributes: { bangleSize: '2.6' }, stock: 5, weightGramsOverride: 19.4 }, { label: '2.8', attributes: { bangleSize: '2.8' }, stock: 2, weightGramsOverride: 20.3 }] },
  { id: 'prod_meera_necklace', sku: 'EVG-G-NCK-002', name: 'Meera Temple Necklace', slug: 'meera-temple-necklace', description: 'Inspired by South Indian temple jewellery, the Meera necklace layers hand-engraved lakshmi motifs on a 22K gold chain with an adjustable hook clasp.', shortDescription: 'Hand-engraved 22K temple necklace.', categoryId: 'cat_gold_necklaces', metalType: MetalType.GOLD, purity: '22K', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 34.2, makingChargePercent: 14, stoneCharge: null, compareAtPrice: null, isFeatured: true, isNew: false, tags: ['necklace', 'bridal', 'temple'], ratingAverage: 4.9, ratingCount: 12, palette: GOLD, variants: single(2) },
  { id: 'prod_lotus_studs', sku: 'EVG-G-EAR-003', name: 'Lotus Stud Earrings', slug: 'lotus-stud-earrings', description: 'Eight-petal lotus studs in 22K gold with a brushed centre and polished edges. Light enough for all-day wear, with secure screw-back posts.', shortDescription: 'Brushed-and-polished 22K lotus studs.', categoryId: 'cat_gold_earrings', metalType: MetalType.GOLD, purity: '22K', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 4.8, makingChargePercent: 16, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: true, tags: ['earrings', 'studs', 'everyday'], ratingAverage: 4.7, ratingCount: 48, palette: GOLD, variants: single(12) },
  { id: 'prod_classic_band', sku: 'EVG-G-RNG-004', name: 'Classic Court Band', slug: 'classic-court-band', description: 'A 3mm court-profile band in 18K yellow gold — rounded inside and out for comfort. The ring that goes with everything, including another ring.', shortDescription: '3mm comfort-fit 18K band.', categoryId: 'cat_gold_rings', metalType: MetalType.GOLD, purity: '18K', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 5.2, makingChargePercent: 10, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: false, tags: ['ring', 'band', 'wedding'], ratingAverage: 4.6, ratingCount: 77, palette: GOLD, variants: ringSizes(['10', '11', '12', '13', '14', '15']) },
  { id: 'prod_sunburst_pendant', sku: 'EVG-G-NCK-005', name: 'Sunburst Pendant Chain', slug: 'sunburst-pendant-chain', description: 'A radiating sunburst disc on a fine 18K cable chain. Engraved by hand, so no two are quite identical. Wear alone or layered.', shortDescription: 'Hand-engraved 18K sunburst on cable chain.', categoryId: 'cat_gold_necklaces', metalType: MetalType.GOLD, purity: '18K', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 8.1, makingChargePercent: 12, stoneCharge: null, compareAtPrice: null, isFeatured: true, isNew: true, tags: ['necklace', 'pendant', 'layering'], ratingAverage: 4.8, ratingCount: 19, palette: GOLD, variants: lengths(['16', '18', '20']) },

  // ---- Diamond & gemstone (fixed) ----
  { id: 'prod_celeste_solitaire', sku: 'EVG-D-RNG-006', name: 'Celeste Solitaire Ring', slug: 'celeste-solitaire-ring', description: 'A 0.50ct round brilliant (G colour, VS1) held in a four-prong 18K white gold setting. IGI certified. The setting is raised just enough to let a band sit flush beneath it.', shortDescription: '0.50ct round brilliant, 18K white gold, IGI certified.', categoryId: 'cat_diamond_rings', metalType: MetalType.DIAMOND, purity: '18K', pricingMode: PricingMode.FIXED, basePrice: 84500, weightGrams: 3.1, makingChargePercent: null, stoneCharge: null, compareAtPrice: 92000, isFeatured: true, isNew: false, tags: ['ring', 'solitaire', 'engagement', 'certified'], ratingAverage: 5, ratingCount: 8, palette: DIAMOND, variants: ringSizes(['11', '12', '13', '14'], 2) },
  { id: 'prod_halo_pendant', sku: 'EVG-D-PND-007', name: 'Halo Cluster Pendant', slug: 'halo-cluster-pendant', description: 'A 0.20ct centre diamond ringed by sixteen pavé-set stones, on an 18K rose gold chain. Total diamond weight 0.35ct.', shortDescription: '0.35ct total, 18K rose gold.', categoryId: 'cat_diamond_pendants', metalType: MetalType.DIAMOND, purity: '18K', pricingMode: PricingMode.FIXED, basePrice: 46200, weightGrams: 2.4, makingChargePercent: null, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: true, tags: ['pendant', 'halo', 'gift'], ratingAverage: 4.9, ratingCount: 14, palette: DIAMOND, variants: lengths(['16', '18'], 4) },
  { id: 'prod_eternity_band', sku: 'EVG-D-RNG-008', name: 'Full Eternity Band', slug: 'full-eternity-band', description: 'Twenty-four round brilliants channel-set all the way around an 18K white gold band. 1.20ct total. Because it is set full-circle it cannot be resized — choose carefully.', shortDescription: '1.20ct channel-set, 18K white gold.', categoryId: 'cat_diamond_rings', metalType: MetalType.DIAMOND, purity: '18K', pricingMode: PricingMode.FIXED, basePrice: 112000, weightGrams: 3.6, makingChargePercent: null, stoneCharge: null, compareAtPrice: null, isFeatured: true, isNew: false, tags: ['ring', 'eternity', 'anniversary'], ratingAverage: 4.9, ratingCount: 6, palette: DIAMOND, variants: ringSizes(['12', '13', '14'], 1) },
  { id: 'prod_emerald_drops', sku: 'EVG-D-EAR-009', name: 'Emerald Drop Earrings', slug: 'emerald-drop-earrings', description: 'Pear-cut Zambian emeralds (2.10ct pair) suspended from diamond-set 18K yellow gold tops. Natural inclusions are part of the stone and are visible on close inspection.', shortDescription: '2.10ct Zambian emeralds, diamond tops.', categoryId: 'cat_diamond_earrings', metalType: MetalType.GEMSTONE, purity: '18K', pricingMode: PricingMode.FIXED, basePrice: 38900, weightGrams: 4.2, makingChargePercent: null, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: false, tags: ['earrings', 'emerald', 'gemstone', 'occasion'], ratingAverage: 4.7, ratingCount: 9, palette: ['E8EFE9', '2F5D4A'], variants: single(3) },

  // ---- Silver & fashion ----
  { id: 'prod_luna_chain', sku: 'EVG-S-CHN-010', name: 'Luna Curb Chain', slug: 'luna-curb-chain', description: 'A 5mm flat curb chain in 925 sterling silver with a lobster clasp. Rhodium-plated to resist tarnish. Heavy enough to feel like something.', shortDescription: '5mm sterling curb chain, rhodium finish.', categoryId: 'cat_silver_chains', metalType: MetalType.SILVER, purity: '925', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 22, makingChargePercent: 25, stoneCharge: null, compareAtPrice: null, isFeatured: true, isNew: false, tags: ['chain', 'unisex', 'sterling'], ratingAverage: 4.6, ratingCount: 112, palette: SILVER, variants: lengths(['18', '20', '22'], 10) },
  { id: 'prod_oxidised_cuff', sku: 'EVG-S-BRC-011', name: 'Oxidised Vine Cuff', slug: 'oxidised-vine-cuff', description: 'An open cuff in 925 silver, hand-chased with a trailing vine and deliberately oxidised so the pattern reads in relief. Gently adjustable.', shortDescription: 'Hand-chased oxidised sterling cuff.', categoryId: 'cat_silver_bracelets', metalType: MetalType.SILVER, purity: '925', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 31, makingChargePercent: 30, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: true, tags: ['bracelet', 'cuff', 'artisan'], ratingAverage: 4.8, ratingCount: 27, palette: SILVER, variants: single(7) },
  { id: 'prod_pearl_hoops', sku: 'EVG-F-EAR-012', name: 'Pearl Drop Hoops', slug: 'pearl-drop-hoops', description: 'Slim 18K-gold-plated brass hoops with a removable freshwater pearl drop. Two earrings in one; nickel-free.', shortDescription: 'Gold-plated hoops with removable pearl drop.', categoryId: 'cat_silver_earrings', metalType: MetalType.FASHION, purity: null, pricingMode: PricingMode.FIXED, basePrice: 1890, weightGrams: null, makingChargePercent: null, stoneCharge: null, compareAtPrice: 2400, isFeatured: true, isNew: true, tags: ['earrings', 'hoops', 'pearl', 'fashion'], ratingAverage: 4.5, ratingCount: 203, palette: ['F6EFE3', 'B08D57'], variants: single(40) },
  { id: 'prod_bar_necklace', sku: 'EVG-S-CHN-013', name: 'Minimal Bar Necklace', slug: 'minimal-bar-necklace', description: 'A slim horizontal bar on a fine sterling chain, sized for engraving up to twelve characters. Ships in a linen pouch.', shortDescription: 'Engravable sterling bar on fine chain.', categoryId: 'cat_silver_chains', metalType: MetalType.SILVER, purity: '925', pricingMode: PricingMode.WEIGHT_BASED, basePrice: null, weightGrams: 12, makingChargePercent: 28, stoneCharge: null, compareAtPrice: null, isFeatured: false, isNew: false, tags: ['necklace', 'minimal', 'engravable', 'gift'], ratingAverage: 4.7, ratingCount: 64, palette: SILVER, variants: lengths(['16', '18'], 15) },
];

// ---------------------------------------------------------------------------
// Assemble into API shapes
// ---------------------------------------------------------------------------

const toImages = (p: RawProduct): ProductImage[] =>
  [`${p.name}`, `${p.name} · detail`, `${p.name} · worn`].map((label, i) => ({
    id: `${p.id}_img_${i}`,
    productId: p.id,
    url: img(label, p.palette[0], p.palette[1]),
    publicId: null,
    altText: label,
    sortOrder: i,
    isPrimary: i === 0,
    width: 900,
    height: 1100,
    createdAt: NOW,
  }));

const toVariants = (p: RawProduct): ProductVariant[] =>
  p.variants.map((v, i) => ({
    id: `${p.id}_v${i}`,
    productId: p.id,
    sku: `${p.sku}-${i}`,
    label: v.label,
    attributes: v.attributes,
    priceOverride: null,
    weightGramsOverride: v.weightGramsOverride ?? null,
    stockQuantity: v.stock,
    isDefault: v.isDefault ?? false,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  }));

const details: ProductWithDetails[] = raw.map((p) => {
  const category = flatCategories.find((c) => c.id === p.categoryId)!;
  const variants = toVariants(p);
  const images = toImages(p);
  const defaultVariant = variants.find((v) => v.isDefault) ?? variants[0] ?? null;
  const { palette: _palette, variants: _rawVariants, ...rest } = p;
  return {
    ...rest,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    category: { id: category.id, name: category.name, slug: category.slug, parentId: category.parentId },
    images,
    variants,
    pricing: price(p, defaultVariant),
  };
});

const summaries: ProductSummary[] = details.map((d) => ({
  id: d.id,
  sku: d.sku,
  name: d.name,
  slug: d.slug,
  shortDescription: d.shortDescription,
  categoryId: d.categoryId,
  metalType: d.metalType,
  purity: d.purity,
  pricingMode: d.pricingMode,
  compareAtPrice: d.compareAtPrice,
  isFeatured: d.isFeatured,
  isNew: d.isNew,
  ratingAverage: d.ratingAverage,
  ratingCount: d.ratingCount,
  price: d.pricing.price,
  currency: d.pricing.currency,
  primaryImage: d.images[0] ?? null,
  category: { id: d.category.id, name: d.category.name, slug: d.category.slug },
}));

// Build the category tree with product counts (same as GET /api/categories).
const tree: CategoryNode[] = flatCategories
  .filter((c) => c.parentId === null)
  .map((root) => {
    const children = flatCategories
      .filter((c) => c.parentId === root.id)
      .map((c) => ({ ...c, children: [], productCount: summaries.filter((s) => s.categoryId === c.id).length }));
    return { ...root, children, productCount: children.reduce((n, c) => n + (c.productCount ?? 0), 0) };
  });

export const PLACEHOLDER = {
  categories: tree,
  flatCategories,
  products: summaries,
  details,
  /** Price a specific variant client-side (variant picker on the detail page). */
  priceVariant(productId: string, variantId: string | null): PriceBreakdown {
    const p = raw.find((r) => r.id === productId)!;
    const v = variantId ? (toVariants(p).find((x) => x.id === variantId) ?? null) : null;
    return price(p, v);
  },
};
