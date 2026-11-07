/**
 * Mock catalogue shaped like the future Spring Boot API product payload.
 * Replace this module with API calls later without changing ProductCard.
 */
export const categories = [
  {
    id: 1,
    slug: 'seeds',
    name: 'Seeds',
    description: 'Natural goodness packed with essential nutrients.',
    cta: 'Shop Seeds',
    to: '/shop?category=seeds',
  },
  {
    id: 2,
    slug: 'protein-bars',
    name: 'Protein Bars',
    description: 'Convenient protein-packed nutrition for active days.',
    cta: 'Shop Protein Bars',
    to: '/shop?category=protein-bars',
  },
];

export const products = [
  {
    id: 1,
    name: 'Premium Chia Seeds',
    description: 'Tiny seeds packed with omega-3 and everyday nutrition.',
    imageUrl: null,
    categoryId: 1,
    categoryName: 'Seeds',
    variants: [
      { id: 11, weightLabel: '250g', price: 249, stock: 40 },
      { id: 12, weightLabel: '500g', price: 449, stock: 22 },
    ],
    oldPrice: 299,
    icon: 'bi-flower1',
  },
  {
    id: 2,
    name: 'Organic Flax Seeds',
    description: 'Nutty whole flax seeds for smoothies and baking.',
    imageUrl: null,
    categoryId: 1,
    categoryName: 'Seeds',
    variants: [
      { id: 21, weightLabel: '250g', price: 199, stock: 35 },
      { id: 22, weightLabel: '500g', price: 349, stock: 18 },
    ],
    oldPrice: null,
    icon: 'bi-leaf',
  },
  {
    id: 3,
    name: 'Mixed Seed Blend',
    description: 'A balanced blend for snacking and healthy bowls.',
    imageUrl: null,
    categoryId: 1,
    categoryName: 'Seeds',
    variants: [
      { id: 31, weightLabel: '500g', price: 399, stock: 28 },
      { id: 32, weightLabel: '1kg', price: 729, stock: 12 },
    ],
    oldPrice: 449,
    icon: 'bi-basket2',
  },
  {
    id: 4,
    name: 'High Protein Chocolate Bar',
    description: 'Convenient chocolate protein for active days.',
    imageUrl: null,
    categoryId: 2,
    categoryName: 'Protein Bars',
    variants: [
      { id: 41, weightLabel: '60g', price: 129, stock: 50 },
      { id: 42, weightLabel: '250g', price: 449, stock: 20 },
    ],
    oldPrice: null,
    icon: 'bi-box-seam',
  },
];

export const bestSeller = {
  id: 3,
  name: 'Premium Mixed Seeds',
  description:
    'A nutritious blend designed for everyday snacking and healthy meals.',
  categoryName: 'Seeds',
  rating: 4.8,
  reviewHint: 'Customer favourite',
  variants: [
    { id: 31, weightLabel: '250g', price: 249, stock: 20 },
    { id: 32, weightLabel: '500g', price: 399, stock: 28 },
    { id: 33, weightLabel: '1kg', price: 729, stock: 12 },
  ],
  to: '/products/3',
};

export function getFeaturedProducts() {
  return products;
}

export function getLowestVariant(product) {
  if (!product?.variants?.length) {
    return null;
  }
  return [...product.variants].sort((a, b) => a.price - b.price)[0];
}
