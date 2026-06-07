import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, Category, Coupon, Banner, Review } from '@/types';
import { products as seedProducts, categories as seedCategories, coupons as seedCoupons, banners as seedBanners, reviews as seedReviews } from '@/data/seed';
import { generateId } from '@/lib/utils';

interface AdminProductState {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;
}

export const useAdminProductStore = create<AdminProductState>()(
  persist(
    (set, get) => ({
      products: [...seedProducts],
      addProduct: (product) => {
        const newProduct: Product = {
          ...product,
          id: generateId(),
          createdAt: new Date().toISOString(),
        } as Product;
        set((state) => ({ products: [newProduct, ...state.products] }));
        return newProduct;
      },
      updateProduct: (id, data) => {
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
        }));
      },
      deleteProduct: (id) => {
        set((state) => ({ products: state.products.filter((p) => p.id !== id) }));
      },
      getProductById: (id) => get().products.find((p) => p.id === id),
    }),
    { name: 'chunmun-admin-products' }
  )
);

interface AdminCategoryState {
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

export const useAdminCategoryStore = create<AdminCategoryState>()(
  persist(
    (set) => ({
      categories: [...seedCategories],
      addCategory: (category) => {
        const newCategory: Category = {
          ...category,
          id: generateId(),
        } as Category;
        set((state) => ({ categories: [...state.categories, newCategory] }));
        return newCategory;
      },
      updateCategory: (id, data) => {
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },
      deleteCategory: (id) => {
        set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }));
      },
    }),
    { name: 'chunmun-admin-categories' }
  )
);

interface AdminCouponState {
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usageCount'>) => Coupon;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
}

export const useAdminCouponStore = create<AdminCouponState>()(
  persist(
    (set) => ({
      coupons: [...seedCoupons],
      addCoupon: (coupon) => {
        const newCoupon: Coupon = {
          ...coupon,
          id: generateId(),
          usageCount: 0,
        } as Coupon;
        set((state) => ({ coupons: [...state.coupons, newCoupon] }));
        return newCoupon;
      },
      updateCoupon: (id, data) => {
        set((state) => ({
          coupons: state.coupons.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },
      deleteCoupon: (id) => {
        set((state) => ({ coupons: state.coupons.filter((c) => c.id !== id) }));
      },
    }),
    { name: 'chunmun-admin-coupons' }
  )
);

interface AdminBannerState {
  banners: Banner[];
  addBanner: (banner: Omit<Banner, 'id'>) => Banner;
  updateBanner: (id: string, data: Partial<Banner>) => void;
  deleteBanner: (id: string) => void;
}

export const useAdminBannerStore = create<AdminBannerState>()(
  persist(
    (set) => ({
      banners: [...seedBanners],
      addBanner: (banner) => {
        const newBanner: Banner = {
          ...banner,
          id: generateId(),
        } as Banner;
        set((state) => ({ banners: [...state.banners, newBanner] }));
        return newBanner;
      },
      updateBanner: (id, data) => {
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, ...data } : b)),
        }));
      },
      deleteBanner: (id) => {
        set((state) => ({ banners: state.banners.filter((b) => b.id !== id) }));
      },
    }),
    { name: 'chunmun-admin-banners' }
  )
);

interface AdminReviewState {
  reviews: Review[];
  approveReview: (id: string) => void;
  rejectReview: (id: string) => void;
  deleteReview: (id: string) => void;
  addReview: (review: Omit<Review, 'id'>) => Review;
}

export const useAdminReviewStore = create<AdminReviewState>()(
  persist(
    (set) => ({
      reviews: [...seedReviews],
      approveReview: (id) => {
        set((state) => ({
          reviews: state.reviews.map((r) => (r.id === id ? { ...r, isApproved: true } : r)),
        }));
      },
      rejectReview: (id) => {
        set((state) => ({
          reviews: state.reviews.map((r) => (r.id === id ? { ...r, isApproved: false } : r)),
        }));
      },
      deleteReview: (id) => {
        set((state) => ({ reviews: state.reviews.filter((r) => r.id !== id) }));
      },
      addReview: (review) => {
        const newReview: Review = { ...review, id: generateId() } as Review;
        set((state) => ({ reviews: [newReview, ...state.reviews] }));
        return newReview;
      },
    }),
    { name: 'chunmun-admin-reviews' }
  )
);