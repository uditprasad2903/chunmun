import type { Category, Product, Banner, Review, Coupon, Order, User, Address } from '@/types';

export const categories: Category[] = [
  { id: 'cat-1', name: 'Baby Boys', slug: 'baby-boys', description: 'Adorable clothing for baby boys 0-2 years', image: 'https://images.unsplash.com/photo-1519238263496-6362d74c1123?w=400&h=400&fit=crop', sortOrder: 1, isActive: true },
  { id: 'cat-2', name: 'Baby Girls', slug: 'baby-girls', description: 'Cute outfits for baby girls 0-2 years', image: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?w=400&h=400&fit=crop', sortOrder: 2, isActive: true },
  { id: 'cat-3', name: 'Boys Wear', slug: 'boys-wear', description: 'Stylish clothing for boys 2-15 years', image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400&h=400&fit=crop', sortOrder: 3, isActive: true },
  { id: 'cat-4', name: 'Girls Wear', slug: 'girls-wear', description: 'Trendy fashion for girls 2-15 years', image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&h=400&fit=crop', sortOrder: 4, isActive: true },
  { id: 'cat-5', name: 'T-Shirts', slug: 't-shirts', description: 'Comfortable t-shirts for all ages', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', sortOrder: 5, isActive: true },
  { id: 'cat-6', name: 'Shirts', slug: 'shirts', description: 'Formal and casual shirts', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop', sortOrder: 6, isActive: true },
  { id: 'cat-7', name: 'Jeans', slug: 'jeans', description: 'Durable denim jeans for kids', image: 'https://images.unsplash.com/photo-1542272617-08f086302542?w=400&h=400&fit=crop', sortOrder: 7, isActive: true },
  { id: 'cat-8', name: 'Shorts', slug: 'shorts', description: 'Cool shorts for summer', image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400&h=400&fit=crop', sortOrder: 8, isActive: true },
  { id: 'cat-9', name: 'Dresses', slug: 'dresses', description: 'Beautiful dresses for girls', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=400&fit=crop', sortOrder: 9, isActive: true },
  { id: 'cat-10', name: 'Party Wear', slug: 'party-wear', description: 'Special occasion outfits', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=400&fit=crop', sortOrder: 10, isActive: true },
  { id: 'cat-11', name: 'Winter Wear', slug: 'winter-wear', description: 'Warm clothing for winter', image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&h=400&fit=crop', sortOrder: 11, isActive: true },
  { id: 'cat-12', name: 'Footwear', slug: 'footwear', description: 'Shoes, sandals and more', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop', sortOrder: 12, isActive: true },
  { id: 'cat-13', name: 'Accessories', slug: 'accessories', description: 'Hair clips, belts, bags and more', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&h=400&fit=crop', sortOrder: 13, isActive: true },
];

const productImages = (base: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `img-${base}-${i}`,
    url: `https://images.unsplash.com/photo-${[
      '1519238263496-6362d74c1123','1544126592-807ade215a0b','1503919545889-aef636e10ad4',
      '1503342217505-b0a15ec3261c','1521572163474-6864f9cf17ab','1596755094514-f87e34085b2c',
      '1542272617-08f086302542','1591195853828-11db59a44f6b','1515372039744-b8f02a3ae446',
      '1566174053879-31528523f8ae','1544022613-e87ca75a784a','1549298916-b41d501d3772',
      '1556905055-8f358a7a47b2','1519238263530-2e8f3b8e2f9c','1544126592-807ade215a0b',
      '1503919545889-aef636e10ad4','1503342217505-b0a15ec3261c','1521572163474-6864f9cf17ab'
    ][(parseInt(base) + i) % 18]}?w=600&h=800&fit=crop`,
    alt: 'Product image',
    isFeatured: i === 0,
  }));

export const products: Product[] = [
  {
    id: 'prod-1', name: 'Cute Baby Girl Frock', slug: 'cute-baby-girl-frock', sku: 'CF-BG-001', categoryId: 'cat-2',
    brand: 'Chunmun', description: 'Adorable pink frock with floral prints, perfect for your little princess. Made with 100% organic cotton for ultimate comfort.',
    specifications: { Material: 'Organic Cotton', Fit: 'Regular', Care: 'Machine Wash', Pattern: 'Floral Print' },
    images: productImages('1', 4), price: 1299, salePrice: 899, stockQuantity: 50,
    sizes: ['0-6M','6-12M','12-18M','18-24M'], colors: [{name:'Pink',code:'#FFB6C1'},{name:'Peach',code:'#FFDAB9'}],
    ageGroup: '0-2 Years', weight: '200g', tags: ['frock','baby','girls','cotton'], isFeatured: true, isBestSeller: true, isNewArrival: true,
    rating: 4.8, reviewCount: 124, createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: 'prod-2', name: 'Boys Denim Jacket', slug: 'boys-denim-jacket', sku: 'CF-BW-002', categoryId: 'cat-3',
    brand: 'Chunmun', description: 'Stylish denim jacket for boys. Durable, comfortable and perfect for casual outings.',
    specifications: { Material: 'Denim', Fit: 'Regular', Care: 'Machine Wash', Pattern: 'Solid' },
    images: productImages('2', 4), price: 1899, salePrice: 1499, stockQuantity: 35,
    sizes: ['2-3Y','3-4Y','4-5Y','5-6Y','6-7Y'], colors: [{name:'Blue',code:'#4169E1'},{name:'Black',code:'#1a1a1a'}],
    ageGroup: '2-7 Years', weight: '350g', tags: ['jacket','denim','boys','winter'], isFeatured: true, isBestSeller: false, isNewArrival: true,
    rating: 4.6, reviewCount: 89, createdAt: '2025-01-20T10:00:00Z',
  },
  {
    id: 'prod-3', name: 'Princess Party Gown', slug: 'princess-party-gown', sku: 'CF-GW-003', categoryId: 'cat-10',
    brand: 'Chunmun', description: 'Magical princess gown with tulle layers and sparkly details. Perfect for birthdays and special occasions.',
    specifications: { Material: 'Polyester Tulle', Fit: 'Flared', Care: 'Dry Clean', Pattern: 'Embellished' },
    images: productImages('3', 4), price: 2499, salePrice: 1999, stockQuantity: 20,
    sizes: ['3-4Y','4-5Y','5-6Y','6-7Y','7-8Y'], colors: [{name:'Purple',code:'#9370DB'},{name:'Pink',code:'#FF69B4'}],
    ageGroup: '3-8 Years', weight: '400g', tags: ['gown','party','girls','princess'], isFeatured: true, isBestSeller: true, isNewArrival: false,
    rating: 4.9, reviewCount: 210, createdAt: '2024-12-10T10:00:00Z',
  },
  {
    id: 'prod-4', name: 'Comfy Cotton T-Shirt', slug: 'comfy-cotton-t-shirt', sku: 'CF-TS-004', categoryId: 'cat-5',
    brand: 'Chunmun', description: 'Soft cotton t-shirt with fun prints. Breathable fabric keeps kids cool all day.',
    specifications: { Material: '100% Cotton', Fit: 'Regular', Care: 'Machine Wash', Pattern: 'Printed' },
    images: productImages('4', 4), price: 599, salePrice: 449, stockQuantity: 100,
    sizes: ['2-3Y','3-4Y','4-5Y','5-6Y','6-7Y','7-8Y','8-9Y'], colors: [{name:'White',code:'#FFFFFF'},{name:'Yellow',code:'#FFD700'},{name:'Green',code:'#32CD32'}],
    ageGroup: '2-9 Years', weight: '150g', tags: ['tshirt','cotton','casual','summer'], isFeatured: false, isBestSeller: true, isNewArrival: true,
    rating: 4.5, reviewCount: 340, createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'prod-5', name: 'Winter Woolen Sweater', slug: 'winter-woolen-sweater', sku: 'CF-WW-005', categoryId: 'cat-11',
    brand: 'Chunmun', description: 'Cozy woolen sweater to keep your child warm during chilly winters.',
    specifications: { Material: 'Wool Blend', Fit: 'Regular', Care: 'Hand Wash', Pattern: 'Cable Knit' },
    images: productImages('5', 4), price: 1599, salePrice: 1199, stockQuantity: 40,
    sizes: ['2-3Y','3-4Y','4-5Y','5-6Y','6-7Y','7-8Y'], colors: [{name:'Red',code:'#DC143C'},{name:'Navy',code:'#000080'}],
    ageGroup: '2-8 Years', weight: '300g', tags: ['sweater','winter','warm','knit'], isFeatured: false, isBestSeller: false, isNewArrival: false,
    rating: 4.7, reviewCount: 156, createdAt: '2024-11-15T10:00:00Z',
  },
  {
    id: 'prod-6', name: 'Casual Denim Jeans', slug: 'casual-denim-jeans', sku: 'CF-JN-006', categoryId: 'cat-7',
    brand: 'Chunmun', description: 'Classic denim jeans with adjustable waistband for growing kids.',
    specifications: { Material: 'Denim', Fit: 'Slim', Care: 'Machine Wash', Pattern: 'Solid' },
    images: productImages('6', 4), price: 1199, salePrice: 899, stockQuantity: 60,
    sizes: ['3-4Y','4-5Y','5-6Y','6-7Y','7-8Y','8-9Y','9-10Y'], colors: [{name:'Blue',code:'#4169E1'},{name:'Black',code:'#1a1a1a'}],
    ageGroup: '3-10 Years', weight: '280g', tags: ['jeans','denim','casual','bottom'], isFeatured: false, isBestSeller: true, isNewArrival: false,
    rating: 4.4, reviewCount: 278, createdAt: '2024-10-20T10:00:00Z',
  },
  {
    id: 'prod-7', name: 'Summer Cotton Shorts', slug: 'summer-cotton-shorts', sku: 'CF-SH-007', categoryId: 'cat-8',
    brand: 'Chunmun', description: 'Lightweight cotton shorts perfect for hot summer days.',
    specifications: { Material: 'Cotton', Fit: 'Regular', Care: 'Machine Wash', Pattern: 'Striped' },
    images: productImages('7', 4), price: 499, salePrice: 349, stockQuantity: 80,
    sizes: ['2-3Y','3-4Y','4-5Y','5-6Y','6-7Y'], colors: [{name:'Blue',code:'#4169E1'},{name:'Grey',code:'#808080'}],
    ageGroup: '2-7 Years', weight: '120g', tags: ['shorts','summer','cotton','casual'], isFeatured: false, isBestSeller: false, isNewArrival: true,
    rating: 4.3, reviewCount: 190, createdAt: '2025-02-10T10:00:00Z',
  },
  {
    id: 'prod-8', name: 'Elegant Party Shirt', slug: 'elegant-party-shirt', sku: 'CF-SH-008', categoryId: 'cat-6',
    brand: 'Chunmun', description: 'Smart party shirt with subtle patterns for special occasions.',
    specifications: { Material: 'Cotton Blend', Fit: 'Slim', Care: 'Machine Wash', Pattern: 'Checked' },
    images: productImages('8', 4), price: 999, salePrice: 799, stockQuantity: 45,
    sizes: ['3-4Y','4-5Y','5-6Y','6-7Y','7-8Y','8-9Y'], colors: [{name:'White',code:'#FFFFFF'},{name:'Sky Blue',code:'#87CEEB'}],
    ageGroup: '3-9 Years', weight: '180g', tags: ['shirt','party','formal','boys'], isFeatured: true, isBestSeller: false, isNewArrival: true,
    rating: 4.6, reviewCount: 112, createdAt: '2025-01-25T10:00:00Z',
  },
  {
    id: 'prod-9', name: 'Floral Summer Dress', slug: 'floral-summer-dress', sku: 'CF-DR-009', categoryId: 'cat-9',
    brand: 'Chunmun', description: 'Beautiful floral dress with breathable fabric for summer days.',
    specifications: { Material: 'Viscose', Fit: 'A-Line', Care: 'Machine Wash', Pattern: 'Floral' },
    images: productImages('9', 4), price: 1399, salePrice: 1099, stockQuantity: 55,
    sizes: ['3-4Y','4-5Y','5-6Y','6-7Y','7-8Y','8-9Y'], colors: [{name:'Pink',code:'#FFB6C1'},{name:'Yellow',code:'#FFD700'}],
    ageGroup: '3-9 Years', weight: '220g', tags: ['dress','summer','floral','girls'], isFeatured: true, isBestSeller: true, isNewArrival: false,
    rating: 4.7, reviewCount: 267, createdAt: '2024-12-20T10:00:00Z',
  },
  {
    id: 'prod-10', name: 'Baby Boy Romper Set', slug: 'baby-boy-romper-set', sku: 'CF-BB-010', categoryId: 'cat-1',
    brand: 'Chunmun', description: 'Cute romper set with matching cap for baby boys.',
    specifications: { Material: 'Organic Cotton', Fit: 'Regular', Care: 'Machine Wash', Pattern: 'Striped' },
    images: productImages('10', 4), price: 899, salePrice: 699, stockQuantity: 70,
    sizes: ['0-3M','3-6M','6-9M','9-12M'], colors: [{name:'Blue',code:'#4169E1'},{name:'White',code:'#FFFFFF'}],
    ageGroup: '0-1 Years', weight: '160g', tags: ['romper','baby','boys','set'], isFeatured: false, isBestSeller: true, isNewArrival: true,
    rating: 4.8, reviewCount: 198, createdAt: '2025-02-05T10:00:00Z',
  },
  {
    id: 'prod-11', name: 'Kids Running Shoes', slug: 'kids-running-shoes', sku: 'CF-FW-011', categoryId: 'cat-12',
    brand: 'Chunmun', description: 'Lightweight running shoes with cushioned soles for active kids.',
    specifications: { Material: 'Mesh & Rubber', Fit: 'Regular', Care: 'Wipe Clean', Pattern: 'Solid' },
    images: productImages('11', 4), price: 1799, salePrice: 1399, stockQuantity: 30,
    sizes: ['7C','8C','9C','10C','11C','12C','13C'], colors: [{name:'Black',code:'#1a1a1a'},{name:'Red',code:'#DC143C'}],
    ageGroup: '3-12 Years', weight: '250g', tags: ['shoes','footwear','sports','running'], isFeatured: false, isBestSeller: true, isNewArrival: false,
    rating: 4.5, reviewCount: 310, createdAt: '2024-09-15T10:00:00Z',
  },
  {
    id: 'prod-12', name: 'Cute Hair Accessory Set', slug: 'cute-hair-accessory-set', sku: 'CF-AC-012', categoryId: 'cat-13',
    brand: 'Chunmun', description: 'Set of colorful hair clips, bands and bows for girls.',
    specifications: { Material: 'Plastic & Fabric', Fit: 'One Size', Care: 'Wipe Clean', Pattern: 'Mixed' },
    images: productImages('12', 4), price: 399, salePrice: 299, stockQuantity: 120,
    sizes: ['One Size'], colors: [{name:'Multi',code:'#FF69B4'}],
    ageGroup: '2-12 Years', weight: '50g', tags: ['accessories','hair','clips','girls'], isFeatured: false, isBestSeller: false, isNewArrival: true,
    rating: 4.4, reviewCount: 145, createdAt: '2025-02-15T10:00:00Z',
  },
];

export const banners: Banner[] = [
  { id: 'ban-1', title: 'Summer Collection 2025', subtitle: 'Up to 50% off on new arrivals', image: 'https://images.unsplash.com/photo-1519238263496-6362d74c1123?w=1400&h=600&fit=crop', link: '/shop', position: 'hero', sortOrder: 1, isActive: true },
  { id: 'ban-2', title: 'Party Wear Special', subtitle: 'Make every occasion magical', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1400&h=600&fit=crop', link: '/category/party-wear', position: 'hero', sortOrder: 2, isActive: true },
  { id: 'ban-3', title: 'Winter Warmth', subtitle: 'Cozy collection for cold days', image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=1400&h=600&fit=crop', link: '/category/winter-wear', position: 'hero', sortOrder: 3, isActive: true },
  { id: 'ban-4', title: 'Free Shipping', subtitle: 'On orders above ₹999', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&h=300&fit=crop', link: '/shop', position: 'promo', sortOrder: 1, isActive: true },
  { id: 'ban-5', title: 'New Arrivals', subtitle: 'Check out latest trends', image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&h=300&fit=crop', link: '/shop?sort=newest', position: 'promo', sortOrder: 2, isActive: true },
];

export const reviews: Review[] = [
  { id: 'rev-1', productId: 'prod-1', userId: 'u1', userName: 'Priya Sharma', userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', rating: 5, comment: 'Absolutely loved the frock! The fabric is so soft and my daughter looks adorable.', isApproved: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'rev-2', productId: 'prod-1', userId: 'u2', userName: 'Anita Gupta', userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop', rating: 4, comment: 'Great quality but the size runs a bit small. Order one size up.', isApproved: true, createdAt: '2025-01-22T10:00:00Z' },
  { id: 'rev-3', productId: 'prod-3', userId: 'u3', userName: 'Meera Patel', userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop', rating: 5, comment: 'The gown is stunning! My daughter wore it for her birthday and got so many compliments.', isApproved: true, createdAt: '2024-12-25T10:00:00Z' },
  { id: 'rev-4', productId: 'prod-4', userId: 'u4', userName: 'Rahul Verma', userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop', rating: 5, comment: 'Best t-shirts for kids. Very soft cotton and the prints are super cute.', isApproved: true, createdAt: '2025-02-05T10:00:00Z' },
  { id: 'rev-5', productId: 'prod-6', userId: 'u5', userName: 'Sunita Rao', userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop', rating: 4, comment: 'Good quality jeans. The adjustable waist is a great feature.', isApproved: true, createdAt: '2024-11-20T10:00:00Z' },
  { id: 'rev-6', productId: 'prod-9', userId: 'u6', userName: 'Kavita Nair', userAvatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop', rating: 5, comment: 'Beautiful dress! The floral print is even prettier in person.', isApproved: true, createdAt: '2025-01-10T10:00:00Z' },
];

export const coupons: Coupon[] = [
  { id: 'coup-1', code: 'WELCOME20', discountType: 'percentage', discountValue: 20, minOrderAmount: 500, maxDiscount: 200, expiryDate: '2025-12-31T23:59:59Z', usageLimit: 1000, usageCount: 45, isActive: true },
  { id: 'coup-2', code: 'SUMMER50', discountType: 'percentage', discountValue: 50, minOrderAmount: 2000, maxDiscount: 500, expiryDate: '2025-06-30T23:59:59Z', usageLimit: 500, usageCount: 12, isActive: true },
  { id: 'coup-3', code: 'FLAT100', discountType: 'fixed', discountValue: 100, minOrderAmount: 999, expiryDate: '2025-12-31T23:59:59Z', usageLimit: undefined, usageCount: 230, isActive: true },
  { id: 'coup-4', code: 'KIDSLOVE', discountType: 'percentage', discountValue: 15, minOrderAmount: 800, maxDiscount: 300, expiryDate: '2025-12-31T23:59:59Z', usageLimit: 2000, usageCount: 567, isActive: true },
];

export const demoUser: User = {
  id: 'u-demo', name: 'Demo User', email: 'demo@chunmun.com', phone: '+91-9876543210',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  role: 'user', emailVerified: true, phoneVerified: true, createdAt: '2025-01-01T10:00:00Z',
};

export const demoAdmin: User = {
  id: 'u-admin', name: 'Admin User', email: 'admin@chunmun.com', phone: '+91-9876543211',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
  role: 'admin', emailVerified: true, phoneVerified: true, createdAt: '2024-12-01T10:00:00Z',
};

export const demoAddresses: Address[] = [
  { id: 'addr-1', userId: 'u-demo', fullName: 'Demo User', mobile: '9876543210', email: 'demo@chunmun.com', address: '123 Main Street, Apt 4B', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', isDefault: true },
  { id: 'addr-2', userId: 'u-demo', fullName: 'Demo User', mobile: '9876543210', email: 'demo@chunmun.com', address: '456 Park Avenue', city: 'Delhi', state: 'Delhi', pincode: '110001', isDefault: false },
];

export const demoOrders: Order[] = [
  {
    id: 'ord-1', userId: 'u-demo', orderNumber: 'CMF-2025-0001',
    items: [
      { productId: 'prod-1', productName: 'Cute Baby Girl Frock', productImage: products[0].images[0].url, size: '12-18M', color: 'Pink', quantity: 1, price: 899 },
      { productId: 'prod-4', productName: 'Comfy Cotton T-Shirt', productImage: products[3].images[0].url, size: '4-5Y', color: 'Yellow', quantity: 2, price: 449 },
    ],
    subtotal: 1797, shippingCharge: 0, discount: 200, tax: 32, total: 1629,
    couponCode: 'WELCOME20', status: 'delivered', paymentMethod: 'razorpay', paymentStatus: 'paid',
    shippingAddress: demoAddresses[0], trackingNumber: 'IND123456789', createdAt: '2025-01-15T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z',
  },
  {
    id: 'ord-2', userId: 'u-demo', orderNumber: 'CMF-2025-0002',
    items: [
      { productId: 'prod-3', productName: 'Princess Party Gown', productImage: products[2].images[0].url, size: '5-6Y', color: 'Purple', quantity: 1, price: 1999 },
    ],
    subtotal: 1999, shippingCharge: 0, discount: 0, tax: 36, total: 2035,
    status: 'shipped', paymentMethod: 'cod', paymentStatus: 'pending',
    shippingAddress: demoAddresses[0], trackingNumber: 'IND987654321', createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-02-12T10:00:00Z',
  },
  {
    id: 'ord-3', userId: 'u-demo', orderNumber: 'CMF-2025-0003',
    items: [
      { productId: 'prod-6', productName: 'Casual Denim Jeans', productImage: products[5].images[0].url, size: '6-7Y', color: 'Blue', quantity: 1, price: 899 },
      { productId: 'prod-8', productName: 'Elegant Party Shirt', productImage: products[7].images[0].url, size: '6-7Y', color: 'Sky Blue', quantity: 1, price: 799 },
    ],
    subtotal: 1698, shippingCharge: 50, discount: 100, tax: 29, total: 1677,
    couponCode: 'FLAT100', status: 'processing', paymentMethod: 'upi', paymentStatus: 'paid',
    shippingAddress: demoAddresses[1], createdAt: '2025-02-20T10:00:00Z', updatedAt: '2025-02-20T10:00:00Z',
  },
];

export const ageGroups = ['0-1 Years', '0-2 Years', '1-3 Years', '2-5 Years', '2-7 Years', '2-8 Years', '2-9 Years', '3-8 Years', '3-9 Years', '3-10 Years', '3-12 Years', '5-15 Years'];

export const settings = {
  siteName: 'Chunmun Fashion',
  logo: '/logo.png',
  favicon: '/favicon.ico',
  contactEmail: 'support@chunmunfashion.com',
  contactPhone: '+91-1800-123-4567',
  address: '123 Fashion Street, Mumbai, Maharashtra 400001',
  facebook: 'https://facebook.com/chunmunfashion',
  instagram: 'https://instagram.com/chunmunfashion',
  twitter: 'https://twitter.com/chunmunfashion',
  youtube: 'https://youtube.com/chunmunfashion',
  whatsapp: '+91-9876543210',
};
