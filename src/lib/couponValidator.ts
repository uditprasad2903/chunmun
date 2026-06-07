import type { Coupon } from '@/types';

export interface CouponValidationResult {
  valid: boolean;
  discount: number;
  message: string;
}

export function validateCoupon(coupon: Coupon | undefined, subtotal: number): CouponValidationResult {
  if (!coupon) {
    return { valid: false, discount: 0, message: 'Invalid or expired coupon code' };
  }

  if (!coupon.isActive) {
    return { valid: false, discount: 0, message: 'This coupon is no longer active' };
  }

  const now = new Date();
  const expiryDate = new Date(coupon.expiryDate);
  if (now > expiryDate) {
    return { valid: false, discount: 0, message: 'This coupon has expired' };
  }

  if (subtotal < coupon.minOrderAmount) {
    return { valid: false, discount: 0, message: `Minimum order amount of ${formatPrice(coupon.minOrderAmount)} required` };
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false, discount: 0, message: 'This coupon has reached its usage limit' };
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(discount, subtotal);

  return { valid: true, discount, message: `Coupon applied! You saved ${formatPrice(discount)}` };
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function calculateCartTotals(
  subtotal: number,
  coupon: Coupon | undefined
): { discount: number; shipping: number; tax: number; total: number; couponValid: boolean; couponMessage: string } {
  const couponResult = validateCoupon(coupon, subtotal);
  const discount = couponResult.valid ? couponResult.discount : 0;
  const shipping = subtotal >= 999 ? 0 : 50;
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableAmount * 0.05);
  const total = taxableAmount + shipping + tax;

  return {
    discount,
    shipping,
    tax,
    total,
    couponValid: couponResult.valid,
    couponMessage: couponResult.message,
  };
}
