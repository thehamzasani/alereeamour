import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const staticPages = [
  {
    slug: 'about-us',
    title: 'About Us',
    content: `# About Alaree Amour

Welcome to **Alaree Amour** — Pakistan's premier destination for couple accessories.

## Our Story

Alaree Amour was born from a simple idea: every couple deserves to celebrate their bond with beautiful, meaningful accessories. We curate and craft matching pieces that let you carry a piece of your love story wherever you go.

## Our Mission

To help couples express their love through thoughtfully designed accessories that blend tradition with modern elegance.

## Why Choose Us?

- **Quality Craftsmanship**: Every piece is carefully selected for its quality and durability.
- **Personalization**: Add names, dates, or special messages to make your gift truly unique.
- **Gift-Ready Packaging**: Every order comes beautifully wrapped, ready to gift.
- **Nationwide Delivery**: We deliver to every city in Pakistan.`,
  },
  {
    slug: 'faq',
    title: 'Frequently Asked Questions',
    content: `# Frequently Asked Questions

## Orders & Payment

### How do I place an order?
Browse our collection, add items to your cart, and proceed to checkout. You can pay via credit/debit card through PayFast or choose Cash on Delivery.

### What payment methods do you accept?
We accept all major credit/debit cards, JazzCash, and EasyPaisa through PayFast. Cash on Delivery is also available for most cities.

### Can I cancel my order?
Orders can be cancelled before they are shipped. Contact us at hello@alareeamour.pk for assistance.

## Shipping

### How long does delivery take?
Delivery times vary by city: Lahore (1-2 days), other major cities (2-4 days), and remote areas (4-7 days).

### Do you offer free shipping?
Yes! Orders above PKR 2,000 qualify for free shipping nationwide.

## Returns

### What is your return policy?
We accept returns on delivered orders within 7 days of delivery. Please submit a return request through your account dashboard.

### How do I return an item?
Go to your order history, select the delivered order, click "Request Return," and follow the instructions.

## Personalization

### Can I personalize my order?
Many of our products offer personalization options. Look for the "Personalize" checkbox on the product page.`,
  },
  {
    slug: 'shipping-info',
    title: 'Shipping Information',
    content: `# Shipping Information

## Delivery Zones & Timeframes

| Zone | Estimated Delivery |
|------|-------------------|
| Lahore | 1-2 business days |
| Other Punjab | 2-3 business days |
| Karachi | 2-3 business days |
| Other Sindh | 3-4 business days |
| Khyber Pakhtunkhwa | 3-5 business days |
| Balochistan | 4-7 business days |
| Azad Kashmir | 3-5 business days |
| Other Regions | 4-7 business days |

## Shipping Charges

- **Standard Delivery**: PKR 150–350 depending on zone
- **Free Shipping**: On orders above PKR 2,000

## Cash on Delivery

COD is available for most cities. A nominal COD fee applies (varies by zone).

## Tracking

Once your order is shipped, you will receive a tracking number via email. Use this to track your order status.

## Delivery Areas

We deliver to all major cities and towns across Pakistan.`,
  },
  {
    slug: 'returns',
    title: 'Returns & Exchanges',
    content: `# Returns & Exchanges

## Return Policy

We want you to love your purchase. If you are not completely satisfied, you may return eligible items within **7 days of delivery**.

## Eligibility

- Items must be unused and in original packaging
- Personalized items cannot be returned unless defective
- Sale items are final sale unless damaged

## How to Return

1. Log into your account
2. Go to **My Orders** and select the delivered order
3. Click **Request Return** and select the item(s) you wish to return
4. Provide a reason for the return
5. Our team will review your request within 1-2 business days

## Refunds

Once your return is approved and the item is received, your refund will be processed within 5-7 business days. Refunds are issued via the original payment method.

**Note:** Return shipping costs are borne by the customer unless the return is due to a defect or error on our part.`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `# Privacy Policy

## Information We Collect

- **Personal Information**: Name, email address, phone number, shipping address
- **Payment Information**: Processed securely by PayFast — we never store your card details
- **Order History**: Products purchased, order dates, and preferences

## How We Use Your Information

- To process and fulfill your orders
- To communicate order updates and shipping information
- To send promotional offers (only with your consent)
- To improve our products and services

## Data Protection

We implement industry-standard security measures to protect your personal information. Your data is stored securely and never shared with third parties except as required for order fulfillment (e.g., shipping carriers).

## Cookies

We use essential cookies for cart functionality and analytics cookies to improve your browsing experience. You can manage cookie preferences in your browser settings.

## Contact

For privacy-related inquiries, contact us at hello@alareeamour.pk.`,
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    content: `# Terms & Conditions

## General

By placing an order with Alaree Amour, you agree to the following terms and conditions.

## Pricing & Availability

- All prices are in Pakistani Rupees (PKR)
- Prices are subject to change without notice
- We reserve the right to modify or discontinue products at any time

## Orders

- We reserve the right to refuse or cancel any order
- In case of suspected fraud, we may contact you for verification
- Order confirmation does not constitute acceptance until payment is verified

## Shipping & Delivery

- Delivery times are estimates and not guaranteed
- We are not responsible for delays caused by third-party couriers
- Risk of loss passes to you upon delivery

## Intellectual Property

All content, images, and designs on this website are the property of Alaree Amour and may not be reproduced without permission.

## Limitation of Liability

Alaree Amour shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services.

## Changes to Terms

We reserve the right to update these terms at any time. Continued use of our website constitutes acceptance of any changes.`,
  },
]

async function main() {
  console.log('Seeding static pages...')

  for (const page of staticPages) {
    await db.staticPage.upsert({
      where: { slug: page.slug },
      create: page,
      update: { title: page.title, content: page.content },
    })
    console.log(`  ✓ ${page.slug}`)
  }

  console.log('Static pages seeded successfully!')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
