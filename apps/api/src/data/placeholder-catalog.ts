/**
 * Placeholder catalogue.
 *
 * Single source of truth for development data: the Prisma seed inserts it and
 * the in-memory repositories serve it when DATABASE_URL is not set. Image URLs
 * are placehold.co stand-ins shaped like Cloudinary delivery URLs will be.
 */

import { MetalType, PricingMode } from '@evahhglam/constants';

// ---------------------------------------------------------------------------
// Types for the fixture (intentionally close to Prisma create inputs)
// ---------------------------------------------------------------------------

export interface SeedCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  sortOrder: number;
  imageUrl: string;
}

export interface SeedImage {
  url: string;
  altText: string;
  isPrimary?: boolean;
}

export interface SeedVariant {
  sku: string;
  label: string;
  attributes: Record<string, string>;
  stockQuantity: number;
  isDefault?: boolean;
  priceOverride?: number;
  weightGramsOverride?: number;
}

export interface SeedProduct {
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
  images: SeedImage[];
  variants: SeedVariant[];
}

export interface SeedMetalRate {
  metalType: MetalType;
  purity: string;
  ratePerGram: number;
}

// ---------------------------------------------------------------------------
// Image helper — placehold.co in the brand palette, sized like product photos.
// Swap for Cloudinary transformations once uploads are wired.
// ---------------------------------------------------------------------------

const img = (label: string, bg = 'F7F2E9', fg = 'B08D57'): string =>
  `https://placehold.co/900x1100/${bg}/${fg}.jpg?text=${encodeURIComponent(label)}&font=playfair-display`;

const gallery = (name: string, bg?: string, fg?: string): SeedImage[] => [
  { url: img(name, bg, fg), altText: `${name} — front`, isPrimary: true },
  { url: img(`${name} · detail`, bg, fg), altText: `${name} — detail` },
  { url: img(`${name} · worn`, bg, fg), altText: `${name} — worn` },
];

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const CATEGORIES: SeedCategory[] = [
  // Roots
  {
    id: 'cat_gold',
    name: 'Gold',
    slug: 'gold',
    description: 'Hallmarked 22K and 18K gold, priced daily on the live rate.',
    parentId: null,
    sortOrder: 1,
    imageUrl: img('Gold', 'EFE3D0', '8A6D3F'),
  },
  {
    id: 'cat_diamond',
    name: 'Diamond & Gemstone',
    slug: 'diamond',
    description: 'Certified diamonds and natural gemstones set in 18K gold.',
    parentId: null,
    sortOrder: 2,
    imageUrl: img('Diamond', 'F5F3F0', '4A443B'),
  },
  {
    id: 'cat_silver',
    name: 'Silver & Fashion',
    slug: 'silver',
    description: '925 sterling silver and everyday fashion pieces.',
    parentId: null,
    sortOrder: 3,
    imageUrl: img('Silver', 'EEEDEA', '6B655C'),
  },

  // Gold children
  { id: 'cat_gold_rings', name: 'Rings', slug: 'gold-rings', description: 'Bands, cocktail and stackable rings.', parentId: 'cat_gold', sortOrder: 1, imageUrl: img('Gold Rings', 'EFE3D0', '8A6D3F') },
  { id: 'cat_gold_necklaces', name: 'Necklaces', slug: 'gold-necklaces', description: 'Chains, pendants and statement necklaces.', parentId: 'cat_gold', sortOrder: 2, imageUrl: img('Gold Necklaces', 'EFE3D0', '8A6D3F') },
  { id: 'cat_gold_bangles', name: 'Bangles', slug: 'gold-bangles', description: 'Classic and contemporary bangles.', parentId: 'cat_gold', sortOrder: 3, imageUrl: img('Gold Bangles', 'EFE3D0', '8A6D3F') },
  { id: 'cat_gold_earrings', name: 'Earrings', slug: 'gold-earrings', description: 'Studs, jhumkas and drops.', parentId: 'cat_gold', sortOrder: 4, imageUrl: img('Gold Earrings', 'EFE3D0', '8A6D3F') },

  // Diamond children
  { id: 'cat_diamond_rings', name: 'Rings', slug: 'diamond-rings', description: 'Solitaires, halos and eternity bands.', parentId: 'cat_diamond', sortOrder: 1, imageUrl: img('Diamond Rings', 'F5F3F0', '4A443B') },
  { id: 'cat_diamond_pendants', name: 'Pendants', slug: 'diamond-pendants', description: 'Delicate diamond and gemstone pendants.', parentId: 'cat_diamond', sortOrder: 2, imageUrl: img('Diamond Pendants', 'F5F3F0', '4A443B') },
  { id: 'cat_diamond_earrings', name: 'Earrings', slug: 'diamond-earrings', description: 'Studs and drops with certified stones.', parentId: 'cat_diamond', sortOrder: 3, imageUrl: img('Diamond Earrings', 'F5F3F0', '4A443B') },

  // Silver children
  { id: 'cat_silver_chains', name: 'Chains & Necklaces', slug: 'silver-chains', description: 'Sterling chains and layering necklaces.', parentId: 'cat_silver', sortOrder: 1, imageUrl: img('Silver Chains', 'EEEDEA', '6B655C') },
  { id: 'cat_silver_bracelets', name: 'Bracelets', slug: 'silver-bracelets', description: 'Cuffs, bangles and charm bracelets.', parentId: 'cat_silver', sortOrder: 2, imageUrl: img('Silver Bracelets', 'EEEDEA', '6B655C') },
  { id: 'cat_silver_earrings', name: 'Earrings', slug: 'silver-earrings', description: 'Hoops, studs and everyday drops.', parentId: 'cat_silver', sortOrder: 3, imageUrl: img('Silver Earrings', 'EEEDEA', '6B655C') },
];

// ---------------------------------------------------------------------------
// Metal rates (INR per gram) — mock values; replaced by the live feed later
// ---------------------------------------------------------------------------

export const METAL_RATES: SeedMetalRate[] = [
  { metalType: MetalType.GOLD, purity: '24K', ratePerGram: 9840 },
  { metalType: MetalType.GOLD, purity: '22K', ratePerGram: 9020 },
  { metalType: MetalType.GOLD, purity: '18K', ratePerGram: 7380 },
  { metalType: MetalType.GOLD, purity: '14K', ratePerGram: 5740 },
  { metalType: MetalType.SILVER, purity: '999', ratePerGram: 128 },
  { metalType: MetalType.SILVER, purity: '925', ratePerGram: 118 },
  { metalType: MetalType.PLATINUM, purity: '950', ratePerGram: 3420 },
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const ringSizes = (skuBase: string, sizes: string[], stock = 4): SeedVariant[] =>
  sizes.map((size, i) => ({
    sku: `${skuBase}-${size}`,
    label: `Size ${size}`,
    attributes: { ringSize: size },
    stockQuantity: stock,
    isDefault: i === Math.floor(sizes.length / 2),
  }));

const lengths = (skuBase: string, inches: string[], stock = 6): SeedVariant[] =>
  inches.map((len, i) => ({
    sku: `${skuBase}-${len}`,
    label: `${len} inch`,
    attributes: { chainLength: `${len}in` },
    stockQuantity: stock,
    isDefault: i === 0,
  }));

const single = (sku: string, stock = 8): SeedVariant[] => [
  { sku: `${sku}-STD`, label: 'Standard', attributes: {}, stockQuantity: stock, isDefault: true },
];

export const PRODUCTS: SeedProduct[] = [
  // ======================= GOLD (weight-based) ============================
  {
    id: 'prod_aurelia_bangle',
    sku: 'EVG-G-BNG-001',
    name: 'Aurelia Twist Bangle',
    slug: 'aurelia-twist-bangle',
    description:
      'A single rope of 22K gold twisted into a seamless bangle. Hand-finished with a soft satin polish so it catches light without shouting. Hallmarked by BIS.',
    shortDescription: 'Seamless twisted 22K bangle, satin finish.',
    categoryId: 'cat_gold_bangles',
    metalType: MetalType.GOLD,
    purity: '22K',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 18.5,
    makingChargePercent: 12,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: true,
    isNew: false,
    tags: ['bangle', 'everyday', 'hallmarked'],
    ratingAverage: 4.8,
    ratingCount: 31,
    images: gallery('Aurelia Twist Bangle', 'EFE3D0', '8A6D3F'),
    variants: [
      { sku: 'EVG-G-BNG-001-2.4', label: '2.4', attributes: { bangleSize: '2.4' }, stockQuantity: 3, isDefault: true },
      { sku: 'EVG-G-BNG-001-2.6', label: '2.6', attributes: { bangleSize: '2.6' }, stockQuantity: 5, weightGramsOverride: 19.4 },
      { sku: 'EVG-G-BNG-001-2.8', label: '2.8', attributes: { bangleSize: '2.8' }, stockQuantity: 2, weightGramsOverride: 20.3 },
    ],
  },
  {
    id: 'prod_meera_necklace',
    sku: 'EVG-G-NCK-002',
    name: 'Meera Temple Necklace',
    slug: 'meera-temple-necklace',
    description:
      'Inspired by South Indian temple jewellery, the Meera necklace layers hand-engraved lakshmi motifs on a 22K gold chain with an adjustable hook clasp.',
    shortDescription: 'Hand-engraved 22K temple necklace.',
    categoryId: 'cat_gold_necklaces',
    metalType: MetalType.GOLD,
    purity: '22K',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 34.2,
    makingChargePercent: 14,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: true,
    isNew: false,
    tags: ['necklace', 'bridal', 'temple'],
    ratingAverage: 4.9,
    ratingCount: 12,
    images: gallery('Meera Temple Necklace', 'EFE3D0', '8A6D3F'),
    variants: single('EVG-G-NCK-002', 2),
  },
  {
    id: 'prod_lotus_studs',
    sku: 'EVG-G-EAR-003',
    name: 'Lotus Stud Earrings',
    slug: 'lotus-stud-earrings',
    description:
      'Eight-petal lotus studs in 22K gold with a brushed centre and polished edges. Light enough for all-day wear, with secure screw-back posts.',
    shortDescription: 'Brushed-and-polished 22K lotus studs.',
    categoryId: 'cat_gold_earrings',
    metalType: MetalType.GOLD,
    purity: '22K',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 4.8,
    makingChargePercent: 16,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: true,
    tags: ['earrings', 'studs', 'everyday'],
    ratingAverage: 4.7,
    ratingCount: 48,
    images: gallery('Lotus Stud Earrings', 'EFE3D0', '8A6D3F'),
    variants: single('EVG-G-EAR-003', 12),
  },
  {
    id: 'prod_classic_band',
    sku: 'EVG-G-RNG-004',
    name: 'Classic Court Band',
    slug: 'classic-court-band',
    description:
      'A 3mm court-profile band in 18K yellow gold — rounded inside and out for comfort. The ring that goes with everything, including another ring.',
    shortDescription: '3mm comfort-fit 18K band.',
    categoryId: 'cat_gold_rings',
    metalType: MetalType.GOLD,
    purity: '18K',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 5.2,
    makingChargePercent: 10,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: false,
    tags: ['ring', 'band', 'wedding'],
    ratingAverage: 4.6,
    ratingCount: 77,
    images: gallery('Classic Court Band', 'EFE3D0', '8A6D3F'),
    variants: ringSizes('EVG-G-RNG-004', ['10', '11', '12', '13', '14', '15']),
  },
  {
    id: 'prod_sunburst_pendant',
    sku: 'EVG-G-NCK-005',
    name: 'Sunburst Pendant Chain',
    slug: 'sunburst-pendant-chain',
    description:
      'A radiating sunburst disc on a fine 18K cable chain. Engraved by hand, so no two are quite identical. Wear alone or layered.',
    shortDescription: 'Hand-engraved 18K sunburst on cable chain.',
    categoryId: 'cat_gold_necklaces',
    metalType: MetalType.GOLD,
    purity: '18K',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 8.1,
    makingChargePercent: 12,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: true,
    isNew: true,
    tags: ['necklace', 'pendant', 'layering'],
    ratingAverage: 4.8,
    ratingCount: 19,
    images: gallery('Sunburst Pendant Chain', 'EFE3D0', '8A6D3F'),
    variants: lengths('EVG-G-NCK-005', ['16', '18', '20']),
  },

  // ======================= DIAMOND & GEMSTONE (fixed) =====================
  {
    id: 'prod_celeste_solitaire',
    sku: 'EVG-D-RNG-006',
    name: 'Celeste Solitaire Ring',
    slug: 'celeste-solitaire-ring',
    description:
      'A 0.50ct round brilliant (G colour, VS1) held in a four-prong 18K white gold setting. IGI certified. The setting is raised just enough to let a band sit flush beneath it.',
    shortDescription: '0.50ct round brilliant, 18K white gold, IGI certified.',
    categoryId: 'cat_diamond_rings',
    metalType: MetalType.DIAMOND,
    purity: '18K',
    pricingMode: PricingMode.FIXED,
    basePrice: 84500,
    weightGrams: 3.1,
    makingChargePercent: null,
    stoneCharge: null,
    compareAtPrice: 92000,
    isFeatured: true,
    isNew: false,
    tags: ['ring', 'solitaire', 'engagement', 'certified'],
    ratingAverage: 5,
    ratingCount: 8,
    images: gallery('Celeste Solitaire', 'F5F3F0', '4A443B'),
    variants: ringSizes('EVG-D-RNG-006', ['11', '12', '13', '14'], 2),
  },
  {
    id: 'prod_halo_pendant',
    sku: 'EVG-D-PND-007',
    name: 'Halo Cluster Pendant',
    slug: 'halo-cluster-pendant',
    description:
      'A 0.20ct centre diamond ringed by sixteen pavé-set stones, on an 18K rose gold chain. Total diamond weight 0.35ct.',
    shortDescription: '0.35ct total, 18K rose gold.',
    categoryId: 'cat_diamond_pendants',
    metalType: MetalType.DIAMOND,
    purity: '18K',
    pricingMode: PricingMode.FIXED,
    basePrice: 46200,
    weightGrams: 2.4,
    makingChargePercent: null,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: true,
    tags: ['pendant', 'halo', 'gift'],
    ratingAverage: 4.9,
    ratingCount: 14,
    images: gallery('Halo Cluster Pendant', 'F5F3F0', '4A443B'),
    variants: lengths('EVG-D-PND-007', ['16', '18'], 4),
  },
  {
    id: 'prod_eternity_band',
    sku: 'EVG-D-RNG-008',
    name: 'Full Eternity Band',
    slug: 'full-eternity-band',
    description:
      'Twenty-four round brilliants channel-set all the way around an 18K white gold band. 1.20ct total. Because it is set full-circle it cannot be resized — choose carefully.',
    shortDescription: '1.20ct channel-set, 18K white gold.',
    categoryId: 'cat_diamond_rings',
    metalType: MetalType.DIAMOND,
    purity: '18K',
    pricingMode: PricingMode.FIXED,
    basePrice: 112000,
    weightGrams: 3.6,
    makingChargePercent: null,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: true,
    isNew: false,
    tags: ['ring', 'eternity', 'anniversary'],
    ratingAverage: 4.9,
    ratingCount: 6,
    images: gallery('Full Eternity Band', 'F5F3F0', '4A443B'),
    variants: ringSizes('EVG-D-RNG-008', ['12', '13', '14'], 1),
  },
  {
    id: 'prod_emerald_drops',
    sku: 'EVG-D-EAR-009',
    name: 'Emerald Drop Earrings',
    slug: 'emerald-drop-earrings',
    description:
      'Pear-cut Zambian emeralds (2.10ct pair) suspended from diamond-set 18K yellow gold tops. Natural inclusions are part of the stone and are visible on close inspection.',
    shortDescription: '2.10ct Zambian emeralds, diamond tops.',
    categoryId: 'cat_diamond_earrings',
    metalType: MetalType.GEMSTONE,
    purity: '18K',
    pricingMode: PricingMode.FIXED,
    basePrice: 38900,
    weightGrams: 4.2,
    makingChargePercent: null,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: false,
    tags: ['earrings', 'emerald', 'gemstone', 'occasion'],
    ratingAverage: 4.7,
    ratingCount: 9,
    images: gallery('Emerald Drop Earrings', 'E8EFE9', '2F5D4A'),
    variants: single('EVG-D-EAR-009', 3),
  },

  // ======================= SILVER & FASHION ===============================
  {
    id: 'prod_luna_chain',
    sku: 'EVG-S-CHN-010',
    name: 'Luna Curb Chain',
    slug: 'luna-curb-chain',
    description:
      'A 5mm flat curb chain in 925 sterling silver with a lobster clasp. Rhodium-plated to resist tarnish. Heavy enough to feel like something.',
    shortDescription: '5mm sterling curb chain, rhodium finish.',
    categoryId: 'cat_silver_chains',
    metalType: MetalType.SILVER,
    purity: '925',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 22,
    makingChargePercent: 25,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: true,
    isNew: false,
    tags: ['chain', 'unisex', 'sterling'],
    ratingAverage: 4.6,
    ratingCount: 112,
    images: gallery('Luna Curb Chain', 'EEEDEA', '6B655C'),
    variants: lengths('EVG-S-CHN-010', ['18', '20', '22'], 10),
  },
  {
    id: 'prod_oxidised_cuff',
    sku: 'EVG-S-BRC-011',
    name: 'Oxidised Vine Cuff',
    slug: 'oxidised-vine-cuff',
    description:
      'An open cuff in 925 silver, hand-chased with a trailing vine and deliberately oxidised so the pattern reads in relief. Gently adjustable.',
    shortDescription: 'Hand-chased oxidised sterling cuff.',
    categoryId: 'cat_silver_bracelets',
    metalType: MetalType.SILVER,
    purity: '925',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 31,
    makingChargePercent: 30,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: true,
    tags: ['bracelet', 'cuff', 'artisan'],
    ratingAverage: 4.8,
    ratingCount: 27,
    images: gallery('Oxidised Vine Cuff', 'EEEDEA', '6B655C'),
    variants: single('EVG-S-BRC-011', 7),
  },
  {
    id: 'prod_pearl_hoops',
    sku: 'EVG-F-EAR-012',
    name: 'Pearl Drop Hoops',
    slug: 'pearl-drop-hoops',
    description:
      'Slim 18K-gold-plated brass hoops with a removable freshwater pearl drop. Two earrings in one; nickel-free.',
    shortDescription: 'Gold-plated hoops with removable pearl drop.',
    categoryId: 'cat_silver_earrings',
    metalType: MetalType.FASHION,
    purity: null,
    pricingMode: PricingMode.FIXED,
    basePrice: 1890,
    weightGrams: null,
    makingChargePercent: null,
    stoneCharge: null,
    compareAtPrice: 2400,
    isFeatured: true,
    isNew: true,
    tags: ['earrings', 'hoops', 'pearl', 'fashion'],
    ratingAverage: 4.5,
    ratingCount: 203,
    images: gallery('Pearl Drop Hoops', 'F6EFE3', 'B08D57'),
    variants: single('EVG-F-EAR-012', 40),
  },
  {
    id: 'prod_bar_necklace',
    sku: 'EVG-S-CHN-013',
    name: 'Minimal Bar Necklace',
    slug: 'minimal-bar-necklace',
    description:
      'A slim horizontal bar on a fine sterling chain, sized for engraving up to twelve characters. Ships in a linen pouch.',
    shortDescription: 'Engravable sterling bar on fine chain.',
    categoryId: 'cat_silver_chains',
    metalType: MetalType.SILVER,
    purity: '925',
    pricingMode: PricingMode.WEIGHT_BASED,
    basePrice: null,
    weightGrams: 12,
    makingChargePercent: 28,
    stoneCharge: null,
    compareAtPrice: null,
    isFeatured: false,
    isNew: false,
    tags: ['necklace', 'minimal', 'engravable', 'gift'],
    ratingAverage: 4.7,
    ratingCount: 64,
    images: gallery('Minimal Bar Necklace', 'EEEDEA', '6B655C'),
    variants: lengths('EVG-S-CHN-013', ['16', '18'], 15),
  },
];
