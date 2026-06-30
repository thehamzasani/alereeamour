import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Alaree Amour...')

  // ── BCRYPT ROUNDS 12 ──
  const hash = (pw: string) => bcrypt.hashSync(pw, 12)

  // ── STORE SETTINGS ──
  await db.storeSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      announcementEnabled: true,
      announcementText: 'Free shipping above PKR 2000! 💍',
      codEnabled: true,
      autoApproveReviews: false,
    },
  })
  console.log('  ✓ StoreSettings')

  // ── ORDER SEQUENCE ──
  const currentYear = new Date().getFullYear()
  await db.orderSequence.upsert({
    where: { id: 'singleton' },
    update: { year: currentYear, counter: 3 },
    create: { id: 'singleton', year: currentYear, counter: 3 },
  })
  console.log('  ✓ OrderSequence')

  // ── STATIC PAGES ──
  const staticPages = [
    {
      slug: 'about-us',
      title: 'About Us',
      content: `# About Alaree Amour\n\nAlaree Amour is a premium couple accessories brand based in Pakistan. We believe that love is in the details — and what better way to celebrate your bond than with matching accessories that tell your unique story?\n\nOur curated collection features bracelets, rings, necklaces, watches, and keychains designed for couples who value quality, style, and meaning.\n\nEvery piece is thoughtfully designed, handpicked, and packaged with care to make every gifting moment special.`,
    },
    {
      slug: 'faq',
      title: 'Frequently Asked Questions',
      content: `# Frequently Asked Questions\n\n## How do I place an order?\nBrowse our collection, add items to your cart, and proceed to checkout. You can pay via credit/debit card, JazzCash, EasyPaisa, or Cash on Delivery.\n\n## Can I personalize my order?\nYes! Select products offer personalization options like engraving names, initials, or special dates. Look for the "Personalize" option on product pages.\n\n## How long does shipping take?\nDelivery times vary by location. Lahore: 1-2 business days. Other Punjab/Karachi: 2-3 days. Other cities: 3-5 business days.\n\n## What is your return policy?\nWe accept returns within 7 days of delivery for defective or incorrect items. See our Returns page for details.`,
    },
    {
      slug: 'shipping-info',
      title: 'Shipping Information',
      content: `# Shipping Information\n\nWe ship across all cities in Pakistan.\n\n## Shipping Rates\n- **Lahore:** PKR 100 (1-2 business days)\n- **Other Punjab & Islamabad:** PKR 150 (2-3 business days)\n- **Karachi:** PKR 120 (1-2 business days)\n- **Other Sindh:** PKR 200 (2-3 business days)\n- **Khyber Pakhtunkhwa:** PKR 250 (3-4 business days)\n- **Balochistan:** PKR 300 (3-5 business days)\n- **Azad Kashmir:** PKR 250 (3-4 business days)\n- **Other regions:** PKR 300 (3-5 business days)\n\n## Free Shipping\nFree shipping on all orders above PKR 2,000!`,
    },
    {
      slug: 'returns',
      title: 'Returns & Exchanges',
      content: `# Returns & Exchanges\n\nWe want you to love your purchase. If something isn't right, here's how we can help:\n\n## Eligibility\n- Items must be returned within 7 days of delivery\n- Products must be unused, unworn, and in original packaging\n- Personalized items cannot be returned unless defective\n\n## Process\n1. Submit a return request from your account orders page\n2. Our team will review and approve within 24-48 hours\n3. You'll receive instructions to ship the item back\n4. Once received and inspected, we'll process your refund\n\n## Refunds\nRefunds are processed within 5-7 business days after the returned item is received.`,
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      content: `# Privacy Policy\n\nAt Alaree Amour, we take your privacy seriously.\n\n## Information We Collect\n- Name, email address, phone number\n- Shipping and billing addresses\n- Order history and preferences\n\n## How We Use Your Information\n- Process and fulfill your orders\n- Send order updates and shipping notifications\n- Improve our products and services\n- Send promotional offers (only with your consent)\n\n## Data Security\nWe implement industry-standard security measures to protect your personal information. Payment transactions are processed securely through PayFast.\n\n## Contact\nFor privacy-related inquiries, contact us at hello@alareeamour.pk.`,
    },
    {
      slug: 'terms',
      title: 'Terms & Conditions',
      content: `# Terms & Conditions\n\nBy using Alaree Amour, you agree to these terms.\n\n## Use of Service\n- You must be at least 13 years old to use our service\n- Account information must be accurate and kept confidential\n- We reserve the right to refuse service to anyone\n\n## Pricing & Availability\n- All prices are in Pakistani Rupees (PKR)\n- We reserve the right to modify prices without prior notice\n- Product availability is subject to change\n\n## Intellectual Property\nAll content, designs, and materials on this website are the property of Alaree Amour and may not be reproduced without permission.\n\n## Limitation of Liability\nAlaree Amour shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services.`,
    },
  ]
  for (const page of staticPages) {
    await db.staticPage.upsert({
      where: { slug: page.slug },
      update: { title: page.title, content: page.content },
      create: page,
    })
  }
  console.log('  ✓ StaticPages')

  // ── NEWSLETTER SUBSCRIBERS ──
  await db.newsletterSubscriber.createMany({
    data: [
      { email: 'subscriber1@test.com' },
      { email: 'subscriber2@test.com' },
    ],
    skipDuplicates: true,
  })
  console.log('  ✓ NewsletterSubscribers')

  // ── ADMINS ──
  const admin1 = await db.admin.upsert({
    where: { email: 'admin@alareeamour.pk' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@alareeamour.pk',
      password: hash('Admin@123456'),
      role: 'SUPER_ADMIN',
    },
  })
  const admin2 = await db.admin.upsert({
    where: { email: 'manager@alareeamour.pk' },
    update: {},
    create: {
      name: 'Store Manager',
      email: 'manager@alareeamour.pk',
      password: hash('Manager@123'),
      role: 'MANAGER',
    },
  })
  console.log('  ✓ Admins')

  // ── CATEGORIES ──
  const categories = [
    { name: 'Bracelets', slug: 'bracelets', description: 'Matching couple bracelets' },
    { name: 'Rings', slug: 'rings', description: 'Couple rings and bands' },
    { name: 'Necklaces', slug: 'necklaces', description: 'Matching necklaces for couples' },
    { name: 'Watches', slug: 'watches', description: 'His and hers watches' },
    { name: 'Keychains', slug: 'keychains', description: 'Couple keychain accessories' },
  ]
  const createdCategories: Record<string, string> = {}
  for (const cat of categories) {
    const c = await db.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
    createdCategories[cat.slug] = c.id
  }
  console.log('  ✓ Categories')

  // ── SHIPPING RATES ──
  const shippingRates = [
    { zone: 'LAHORE' as const, rate: 100, codFee: 50, estimatedDays: '1-2 business days' },
    { zone: 'OTHER_PUNJAB' as const, rate: 150, codFee: 50, estimatedDays: '2-3 business days' },
    { zone: 'KARACHI' as const, rate: 120, codFee: 50, estimatedDays: '1-2 business days' },
    { zone: 'OTHER_SINDH' as const, rate: 200, codFee: 50, estimatedDays: '2-3 business days' },
    { zone: 'KPK' as const, rate: 250, codFee: 50, estimatedDays: '3-4 business days' },
    { zone: 'BALOCHISTAN' as const, rate: 300, codFee: 50, estimatedDays: '3-5 business days' },
    { zone: 'AJK' as const, rate: 250, codFee: 50, estimatedDays: '3-4 business days' },
    { zone: 'OTHER' as const, rate: 300, codFee: 50, estimatedDays: '3-5 business days' },
  ]
  for (const sr of shippingRates) {
    await db.shippingRate.upsert({
      where: { zone: sr.zone },
      update: { rate: sr.rate, codFee: sr.codFee, estimatedDays: sr.estimatedDays },
      create: sr,
    })
  }
  console.log('  ✓ ShippingRates')

  // ── PRODUCTS ──
  const now = new Date()
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  type ProductSeed = {
    name: string
    slug: string
    categorySlug: string
    description: string
    tags: string[]
    soldAsPair: boolean
    personalizationEnabled: boolean
    personalizationLabel?: string
    giftWrappingEligible: boolean
    occasions: string[]
    status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED'
    avgRating: number
    reviewCount: number
    salesCount: number
    publishedAt?: Date
    variants: {
      color?: string
      size?: string
      material?: string
      sku: string
      price: number
      salePrice?: number
      saleStart?: Date
      saleEnd?: Date
      stock: number
    }[]
  }

  const products: ProductSeed[] = [
    // ── Bracelets ──
    {
      name: 'Eternal Knot Couple Bracelets',
      slug: 'eternal-knot-couple-bracelets',
      categorySlug: 'bracelets',
      description: 'Beautiful matching couple bracelets featuring an elegant knot design symbolizing your unbreakable bond. Crafted from premium stainless steel with a polished finish. Each set includes one his and one hers bracelet.',
      tags: ['best-seller', 'knot', 'minimalist'],
      soldAsPair: true,
      personalizationEnabled: true,
      personalizationLabel: 'Engrave names or date (max 20 chars)',
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'ANNIVERSARY', 'WEDDING', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.8,
      reviewCount: 24,
      salesCount: 156,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: 'Adjustable', material: 'Stainless Steel', sku: 'EK-BR-SLVR', price: 1499, salePrice: 1299, saleStart: lastWeek, saleEnd: nextWeek, stock: 50 },
        { color: 'Gold', size: 'Adjustable', material: 'Stainless Steel', sku: 'EK-BR-GLD', price: 1699, stock: 35 },
        { color: 'Rose Gold', size: 'Adjustable', material: 'Stainless Steel', sku: 'EK-BR-RSG', price: 1699, stock: 40 },
      ],
    },
    {
      name: 'Minimalist Leather Couple Band',
      slug: 'minimalist-leather-couple-band',
      categorySlug: 'bracelets',
      description: 'Sleek genuine leather bracelets for minimalist couples. Features a magnetic clasp for easy wear. Available in classic colors.',
      tags: ['leather', 'minimalist', 'everyday'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'ANNIVERSARY', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.5,
      reviewCount: 18,
      salesCount: 89,
      publishedAt: lastWeek,
      variants: [
        { color: 'Black', size: 'Medium', material: 'Genuine Leather', sku: 'ML-BR-BLK', price: 1199, stock: 30 },
        { color: 'Brown', size: 'Medium', material: 'Genuine Leather', sku: 'ML-BR-BRN', price: 1199, stock: 25 },
        { color: 'Black', size: 'Large', material: 'Genuine Leather', sku: 'ML-BR-BLK-L', price: 1199, stock: 20 },
        { color: 'Brown', size: 'Large', material: 'Genuine Leather', sku: 'ML-BR-BRN-L', price: 1199, stock: 20 },
      ],
    },
    {
      name: 'Beaded Love Charm Bracelet',
      slug: 'beaded-love-charm-bracelet',
      categorySlug: 'bracelets',
      description: 'Handmade beaded bracelet with a heart-shaped charm. Each bracelet features semi-precious beads and a sterling silver charm.',
      tags: ['beaded', 'charm', 'handmade'],
      soldAsPair: false,
      personalizationEnabled: true,
      personalizationLabel: 'Engrave initials on charm',
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'BIRTHDAY', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.3,
      reviewCount: 12,
      salesCount: 67,
      publishedAt: lastWeek,
      variants: [
        { color: 'Pink & White', size: 'Adjustable', material: 'Semi-Precious Beads', sku: 'BL-BR-PNK', price: 899, stock: 45 },
        { color: 'Red & Gold', size: 'Adjustable', material: 'Semi-Precious Beads', sku: 'BL-BR-RED', price: 899, stock: 30 },
        { color: 'Blue & Silver', size: 'Adjustable', material: 'Semi-Precious Beads', sku: 'BL-BR-BLU', price: 899, salePrice: 749, saleStart: lastWeek, saleEnd: nextWeek, stock: 25 },
      ],
    },
    // ── Rings ──
    {
      name: 'Promise Ring Set His & Hers',
      slug: 'promise-ring-set-his-hers',
      categorySlug: 'rings',
      description: 'Elegant promise rings for couples. Crafted from high-quality stainless steel with a comfort-fit design. The set includes matching his and hers rings.',
      tags: ['promise', 'engagement', 'classic'],
      soldAsPair: true,
      personalizationEnabled: true,
      personalizationLabel: 'Engrave inside message (max 15 chars)',
      giftWrappingEligible: true,
      occasions: ['ANNIVERSARY', 'WEDDING', 'VALENTINES'],
      status: 'ACTIVE',
      avgRating: 4.9,
      reviewCount: 31,
      salesCount: 203,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: '6-12 (Set)', material: 'Stainless Steel', sku: 'PR-RG-SLV', price: 1999, salePrice: 1799, saleStart: lastWeek, saleEnd: nextWeek, stock: 60 },
        { color: 'Gold', size: '6-12 (Set)', material: 'Stainless Steel', sku: 'PR-RG-GLD', price: 2299, stock: 40 },
        { color: 'Rose Gold', size: '6-12 (Set)', material: 'Stainless Steel', sku: 'PR-RG-RSG', price: 2299, stock: 35 },
      ],
    },
    {
      name: 'Infinity Band Couple Ring',
      slug: 'infinity-band-couple-ring',
      categorySlug: 'rings',
      description: 'Sleek infinity-designed band rings for couples. The continuous loop represents everlasting love. Hypoallergenic and tarnish-resistant.',
      tags: ['infinity', 'band', 'hypoallergenic'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['ANNIVERSARY', 'WEDDING', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.6,
      reviewCount: 15,
      salesCount: 78,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: '6', material: 'Titanium', sku: 'IB-RG-S6', price: 2499, stock: 15 },
        { color: 'Silver', size: '7', material: 'Titanium', sku: 'IB-RG-S7', price: 2499, stock: 20 },
        { color: 'Silver', size: '8', material: 'Titanium', sku: 'IB-RG-S8', price: 2499, stock: 18 },
        { color: 'Silver', size: '9', material: 'Titanium', sku: 'IB-RG-S9', price: 2499, stock: 22 },
        { color: 'Silver', size: '10', material: 'Titanium', sku: 'IB-RG-S10', price: 2499, stock: 12 },
        { color: 'Silver', size: '11', material: 'Titanium', sku: 'IB-RG-S11', price: 2499, stock: 10 },
        { color: 'Silver', size: '12', material: 'Titanium', sku: 'IB-RG-S12', price: 2499, stock: 8 },
      ],
    },
    // ── Necklaces ──
    {
      name: 'Lock & Key Pendant Necklace Set',
      slug: 'lock-key-pendant-necklace-set',
      categorySlug: 'necklaces',
      description: 'Romantic lock and key pendant necklace set. She wears the lock, he wears the key — a beautiful symbol of how you complete each other.',
      tags: ['lock-key', 'pendant', 'romantic'],
      soldAsPair: true,
      personalizationEnabled: true,
      personalizationLabel: 'Engrave names on lock',
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'ANNIVERSARY', 'WEDDING', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.7,
      reviewCount: 28,
      salesCount: 134,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: '18" + 20"', material: 'Stainless Steel', sku: 'LK-NK-SLV', price: 1799, salePrice: 1599, saleStart: lastWeek, saleEnd: nextWeek, stock: 45 },
        { color: 'Gold', size: '18" + 20"', material: 'Stainless Steel', sku: 'LK-NK-GLD', price: 1999, stock: 30 },
      ],
    },
    {
      name: 'Half Heart Necklace Set',
      slug: 'half-heart-necklace-set',
      categorySlug: 'necklaces',
      description: 'When two halves become one. Each pendant is half a heart that fits perfectly together with your partner\'s. A timeless symbol of your bond.',
      tags: ['heart', 'half-heart', 'romantic'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'ANNIVERSARY', 'BIRTHDAY'],
      status: 'ACTIVE',
      avgRating: 4.4,
      reviewCount: 20,
      salesCount: 95,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: '18"', material: 'Stainless Steel', sku: 'HH-NK-SLV', price: 1299, stock: 55 },
        { color: 'Rose Gold', size: '18"', material: 'Stainless Steel', sku: 'HH-NK-RSG', price: 1399, stock: 40 },
        { color: 'Gold', size: '18"', material: 'Stainless Steel', sku: 'HH-NK-GLD', price: 1499, stock: 35 },
      ],
    },
    // ── Watches ──
    {
      name: 'Classic Couple Analog Watch Set',
      slug: 'classic-couple-analog-watch-set',
      categorySlug: 'watches',
      description: 'Timeless analog watch set for couples. Features a clean white dial, genuine leather strap, and Japanese quartz movement. His: 42mm, Hers: 32mm.',
      tags: ['classic', 'analog', 'leather-strap'],
      soldAsPair: true,
      personalizationEnabled: true,
      personalizationLabel: 'Engrave initials on case back',
      giftWrappingEligible: true,
      occasions: ['ANNIVERSARY', 'WEDDING', 'VALENTINES'],
      status: 'ACTIVE',
      avgRating: 4.6,
      reviewCount: 16,
      salesCount: 54,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver/Black', size: '42mm + 32mm', material: 'Stainless Steel / Leather', sku: 'CC-WT-SLV', price: 3499, salePrice: 2999, saleStart: lastWeek, saleEnd: nextWeek, stock: 25 },
        { color: 'Gold/Brown', size: '42mm + 32mm', material: 'Stainless Steel / Leather', sku: 'CC-WT-GLD', price: 3999, stock: 15 },
      ],
    },
    {
      name: 'Minimalist Mesh Watch Duo',
      slug: 'minimalist-mesh-watch-duo',
      categorySlug: 'watches',
      description: 'Sleek minimalist watches with fine mesh straps. Ultra-thin design perfect for everyday wear. His: 40mm, Hers: 30mm.',
      tags: ['minimalist', 'mesh', 'ultra-thin'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['ANNIVERSARY', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.2,
      reviewCount: 9,
      salesCount: 32,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: '40mm + 30mm', material: 'Stainless Steel Mesh', sku: 'MM-WT-SLV', price: 2799, stock: 20 },
        { color: 'Rose Gold', size: '40mm + 30mm', material: 'Stainless Steel Mesh', sku: 'MM-WT-RSG', price: 2999, stock: 15 },
      ],
    },
    // ── Keychains ──
    {
      name: 'Couple Name Initial Keychain Set',
      slug: 'couple-name-initial-keychain-set',
      categorySlug: 'keychains',
      description: 'Personalized keychain set with your initials. Each keychain features a sleek metal plate with engraved initials. Perfect everyday reminder of your love.',
      tags: ['initial', 'personalized', 'minimalist'],
      soldAsPair: true,
      personalizationEnabled: true,
      personalizationLabel: 'Enter initials (max 3 chars each)',
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'BIRTHDAY', 'JUST_BECAUSE'],
      status: 'ACTIVE',
      avgRating: 4.7,
      reviewCount: 14,
      salesCount: 112,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: 'Standard', material: 'Stainless Steel', sku: 'CI-KC-SLV', price: 499, stock: 100 },
        { color: 'Gold', size: 'Standard', material: 'Stainless Steel', sku: 'CI-KC-GLD', price: 599, stock: 80 },
        { color: 'Rose Gold', size: 'Standard', material: 'Stainless Steel', sku: 'CI-KC-RSG', price: 599, stock: 75 },
      ],
    },
    {
      name: 'Heart Lock Keychain Duo',
      slug: 'heart-lock-keychain-duo',
      categorySlug: 'keychains',
      description: 'Adorable heart lock and key keychain set. Two pieces that fit together as one. Great gift for new couples or anniversaries.',
      tags: ['heart', 'lock-key', 'cute'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['VALENTINES', 'ANNIVERSARY', 'BIRTHDAY'],
      status: 'ACTIVE',
      avgRating: 4.1,
      reviewCount: 8,
      salesCount: 45,
      publishedAt: lastWeek,
      variants: [
        { color: 'Silver', size: 'Standard', material: 'Zinc Alloy', sku: 'HL-KC-SLV', price: 399, stock: 90 },
        { color: 'Gold', size: 'Standard', material: 'Zinc Alloy', sku: 'HL-KC-GLD', price: 449, stock: 60 },
      ],
    },
    {
      name: 'Silicone Couple Wristband Keychain',
      slug: 'silicone-couple-wristband-keychain',
      categorySlug: 'keychains',
      description: 'Durable silicone wristband that doubles as a keychain. Comfortable to wear and easy to use. Waterproof and sweatproof.',
      tags: ['silicone', 'wristband', 'sporty'],
      soldAsPair: true,
      personalizationEnabled: false,
      giftWrappingEligible: true,
      occasions: ['JUST_BECAUSE', 'BIRTHDAY'],
      status: 'ACTIVE',
      avgRating: 4.0,
      reviewCount: 5,
      salesCount: 28,
      publishedAt: lastWeek,
      variants: [
        { color: 'Black & White', size: 'Adjustable', material: 'Silicone', sku: 'SW-KC-BW', price: 299, stock: 120 },
        { color: 'Red & Pink', size: 'Adjustable', material: 'Silicone', sku: 'SW-KC-RP', price: 299, stock: 100 },
        { color: 'Blue & Teal', size: 'Adjustable', material: 'Silicone', sku: 'SW-KC-BT', price: 299, stock: 95 },
      ],
    },
  ]

  // Seed products with variants and images
  const createdProductIds: string[] = []

  for (const p of products) {
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        categoryId: createdCategories[p.categorySlug],
        tags: p.tags,
        status: p.status as any,
        soldAsPair: p.soldAsPair,
        personalizationEnabled: p.personalizationEnabled,
        personalizationLabel: p.personalizationLabel,
        giftWrappingEligible: p.giftWrappingEligible,
        occasions: p.occasions,
        salesCount: p.salesCount,
        avgRating: p.avgRating,
        reviewCount: p.reviewCount,
        publishedAt: p.publishedAt ?? null,
      },
    })
    createdProductIds.push(product.id)

    // Create variants
    for (const v of p.variants) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: product.id,
          color: v.color,
          size: v.size,
          material: v.material,
          sku: v.sku,
          price: v.price,
          salePrice: v.salePrice,
          saleStart: v.saleStart,
          saleEnd: v.saleEnd,
          stock: v.stock,
        },
      })
    }

    // Create placeholder images (using placehold.co)
    const images = [
      { url: `https://placehold.co/600x600/C2185B/white?text=${encodeURIComponent(p.name.split(' ').slice(0, 2).join('+'))}`, publicId: `seed/${p.slug}-1`, order: 0 },
      { url: `https://placehold.co/600x600/F8BBD0/333?text=${encodeURIComponent(p.name.split(' ').slice(0, 2).join('+'))}`, publicId: `seed/${p.slug}-2`, order: 1 },
      { url: `https://placehold.co/600x600/880E4F/white?text=${encodeURIComponent(p.name.split(' ').slice(0, 2).join('+'))}`, publicId: `seed/${p.slug}-3`, order: 2 },
    ]
    for (const img of images) {
      await db.productImage.create({ data: { ...img, productId: product.id } })
    }
  }
  console.log('  ✓ Products')

  // ── CUSTOMERS ──
  const customer1 = await db.user.upsert({
    where: { email: 'customer1@test.com' },
    update: {},
    create: {
      name: 'Ayesha Khan',
      email: 'customer1@test.com',
      password: hash('Customer@123'),
      phone: '+923001234567',
      isActive: true,
    },
  })
  const customer2 = await db.user.upsert({
    where: { email: 'customer2@test.com' },
    update: {},
    create: {
      name: 'Usman Ali',
      email: 'customer2@test.com',
      password: hash('Customer@123'),
      phone: '+923007654321',
      isActive: true,
    },
  })
  const customer3 = await db.user.upsert({
    where: { email: 'customer3@test.com' },
    update: {},
    create: {
      name: 'Zara Ahmed',
      email: 'customer3@test.com',
      password: hash('Customer@123'),
      phone: '+923001112233',
      isActive: true,
    },
  })
  console.log('  ✓ Customers')

  // ── ADDRESSES ──
  const addr1 = await db.address.create({
    data: {
      userId: customer1.id,
      firstName: 'Ayesha',
      lastName: 'Khan',
      phone: '+923001234567',
      line1: '12-B, Gulberg III',
      city: 'Lahore',
      province: 'Punjab',
      isDefault: true,
    },
  })
  const addr2 = await db.address.create({
    data: {
      userId: customer2.id,
      firstName: 'Usman',
      lastName: 'Ali',
      phone: '+923007654321',
      line1: '45, Clifton Block 5',
      city: 'Karachi',
      province: 'Sindh',
      isDefault: true,
    },
  })
  const addr3 = await db.address.create({
    data: {
      userId: customer3.id,
      firstName: 'Zara',
      lastName: 'Ahmed',
      phone: '+923001112233',
      line1: '78, F-11/1',
      city: 'Islamabad',
      province: 'Islamabad Capital Territory',
      isDefault: true,
    },
  })
  console.log('  ✓ Addresses')

  // ── COUPONS ──
  const coupon1 = await db.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      type: 'PERCENTAGE',
      value: 10,
      minOrderAmount: null,
      perUserLimit: null,
      totalLimit: 100,
      usageCount: 1,
      isActive: true,
    },
  })
  const coupon2 = await db.coupon.upsert({
    where: { code: 'COUPLE200' },
    update: {},
    create: {
      code: 'COUPLE200',
      type: 'FIXED',
      value: 200,
      minOrderAmount: 1500,
      perUserLimit: 1,
      totalLimit: 50,
      usageCount: 0,
      isActive: true,
    },
  })
  const coupon3 = await db.coupon.upsert({
    where: { code: 'FREESHIP' },
    update: {},
    create: {
      code: 'FREESHIP',
      type: 'FREE_SHIPPING',
      value: 0,
      minOrderAmount: 1000,
      perUserLimit: null,
      totalLimit: 50,
      usageCount: 0,
      isActive: true,
    },
  })
  console.log('  ✓ Coupons')

  // ── ORDERS ──
  const orderDate1 = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
  const orderDate2 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const orderDate3 = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)

  // Get the first product variant for each product to use in orders
  const allVariants = await db.productVariant.findMany({ take: 10, orderBy: { createdAt: 'asc' } })

  // Find specific variants we need
  const variant1 = allVariants[0] // Eternal Knot Silver
  const variant2 = allVariants[3] // Minimalist Leather Black Medium
  const variant3 = allVariants[10] // Infinity Band Silver size 8
  const variant4 = allVariants[17] // Lock & Key Silver
  const variant5 = allVariants[20] // Half Heart Silver
  const variant6 = allVariants[26] // Couple Name Initial Silver

  // Order 1: customer1 - PAYFAST + DELIVERED + with WELCOME10 coupon
  const order1 = await db.order.upsert({
    where: { orderNumber: `AA-${currentYear}00001` },
    update: {},
    create: {
      orderNumber: `AA-${currentYear}00001`,
      userId: customer1.id,
      addressId: addr1.id,
      shippingAddress: {
        firstName: 'Ayesha',
        lastName: 'Khan',
        phone: '+923001234567',
        line1: '12-B, Gulberg III',
        city: 'Lahore',
        province: 'Punjab',
      },
      paymentMethod: 'PAYFAST',
      paymentStatus: 'PAID',
      status: 'DELIVERED',
      subtotal: 3298,
      discountAmount: 330,
      shippingAmount: 100,
      codFee: 0,
      total: 3068,
      couponCode: 'WELCOME10',
      shippingZone: 'LAHORE',
      createdAt: orderDate1,
    },
  })

  await db.orderItem.createMany({
    data: [
      {
        orderId: order1.id,
        productId: createdProductIds[0],
        variantId: variant1.id,
        quantity: 1,
        priceAtTime: 1299,
        personalizationText: 'Ayesha ♥ Usman',
        giftWrap: true,
      },
      {
        orderId: order1.id,
        productId: createdProductIds[5],
        variantId: variant4.id,
        quantity: 1,
        priceAtTime: 1599,
        giftWrap: false,
      },
    ],
  })

  // Add CouponUsage for WELCOME10
  await db.couponUsage.create({
    data: {
      couponId: coupon1.id,
      userId: customer1.id,
      orderId: order1.id,
    },
  })

  // Order 2: customer2 - COD + PROCESSING
  const order2 = await db.order.upsert({
    where: { orderNumber: `AA-${currentYear}00002` },
    update: {},
    create: {
      orderNumber: `AA-${currentYear}00002`,
      userId: customer2.id,
      addressId: addr2.id,
      shippingAddress: {
        firstName: 'Usman',
        lastName: 'Ali',
        phone: '+923007654321',
        line1: '45, Clifton Block 5',
        city: 'Karachi',
        province: 'Sindh',
      },
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      status: 'COD_PENDING',
      subtotal: 2499,
      discountAmount: 0,
      shippingAmount: 120,
      codFee: 50,
      total: 2669,
      shippingZone: 'KARACHI',
      createdAt: orderDate2,
    },
  })

  await db.orderItem.createMany({
    data: [
      {
        orderId: order2.id,
        productId: createdProductIds[3],
        variantId: variant3.id,
        quantity: 1,
        priceAtTime: 2499,
        personalizationText: null,
        giftWrap: false,
      },
    ],
  })

  // Order 3: customer3 - PAYFAST + SHIPPED + with tracking
  const order3 = await db.order.upsert({
    where: { orderNumber: `AA-${currentYear}00003` },
    update: {},
    create: {
      orderNumber: `AA-${currentYear}00003`,
      userId: customer3.id,
      addressId: addr3.id,
      shippingAddress: {
        firstName: 'Zara',
        lastName: 'Ahmed',
        phone: '+923001112233',
        line1: '78, F-11/1',
        city: 'Islamabad',
        province: 'Islamabad Capital Territory',
      },
      paymentMethod: 'PAYFAST',
      paymentStatus: 'PAID',
      status: 'SHIPPED',
      subtotal: 2098,
      discountAmount: 0,
      shippingAmount: 150,
      codFee: 0,
      total: 2248,
      trackingNumber: 'PKG-AA-2026-00421',
      shippingZone: 'OTHER_PUNJAB',
      createdAt: orderDate3,
    },
  })

  await db.orderItem.createMany({
    data: [
      {
        orderId: order3.id,
        productId: createdProductIds[4],
        variantId: variant5.id,
        quantity: 1,
        priceAtTime: 1299,
        giftWrap: true,
      },
      {
        orderId: order3.id,
        productId: createdProductIds[9],
        variantId: variant6.id,
        quantity: 1,
        priceAtTime: 499,
        personalizationText: 'Z♡A',
        giftWrap: false,
      },
    ],
  })

  console.log('  ✓ Orders')

  // ── REVIEWS ──
  // 2 approved reviews (customer1 on Eternal Knot, customer2 on Promise Ring)
  const eternalKnotProductId = createdProductIds[0]
  const promiseRingProductId = createdProductIds[3]
  const halfHeartProductId = createdProductIds[5]

  await db.review.upsert({
    where: { productId_userId: { productId: eternalKnotProductId, userId: customer1.id } },
    update: {},
    create: {
      productId: eternalKnotProductId,
      userId: customer1.id,
      rating: 5,
      comment: 'Absolutely beautiful bracelets! The engraving came out perfect and the quality is amazing. We wear them every day and they have not tarnished at all. Highly recommend for couples looking for meaningful matching accessories.',
      status: 'APPROVED',
    },
  })

  await db.review.upsert({
    where: { productId_userId: { productId: promiseRingProductId, userId: customer2.id } },
    update: {},
    create: {
      productId: promiseRingProductId,
      userId: customer2.id,
      rating: 4,
      comment: 'Great quality rings for the price. The comfort fit is really nice and they look more expensive than they are. Only giving 4 stars because the sizing chart could be clearer.',
      status: 'APPROVED',
    },
  })

  // 1 pending review (customer3 on Half Heart)
  await db.review.upsert({
    where: { productId_userId: { productId: halfHeartProductId, userId: customer3.id } },
    update: {},
    create: {
      productId: halfHeartProductId,
      userId: customer3.id,
      rating: 5,
      comment: 'The half heart necklace set is so romantic! My partner and I love that our pendants fit together perfectly. Great quality and fast shipping.',
      status: 'PENDING',
    },
  })

  console.log('  ✓ Reviews')
  console.log('')
  console.log('✅ Seed complete!')
  console.log('')
  console.log('Run: npx prisma generate && npx prisma db push && npx tsx prisma/seed.ts')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
