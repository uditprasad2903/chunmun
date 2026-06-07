import { useAdminProductStore, useAdminCategoryStore, useAdminCouponStore, useAdminBannerStore, useAdminReviewStore } from '@/stores/adminStore';

export function useProducts() {
  return useAdminProductStore((s) => s.products);
}

export function useCategories() {
  return useAdminCategoryStore((s) => s.categories);
}

export function useCoupons() {
  return useAdminCouponStore((s) => s.coupons);
}

export function useBanners() {
  return useAdminBannerStore((s) => s.banners);
}

export function useReviews() {
  return useAdminReviewStore((s) => s.reviews);
}
