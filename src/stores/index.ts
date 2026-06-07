import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, CartItem, WishlistItem, Address, Order, FilterState } from '@/types';
import { demoOrders } from '@/data/seed';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      updateProfile: (data) => set((state) => ({
        user: state.user ? { ...state.user, ...data } : null,
      })),
    }),
    { name: 'chunmun-auth' }
  )
);

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string | null) => void;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      addItem: (item) => set((state) => {
        const existing = state.items.find(
          (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
        );
        if (existing) {
          return {
            items: state.items.map((i) =>
              i.productId === item.productId && i.size === item.size && i.color === item.color
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          };
        }
        return { items: [...state.items, item] };
      }),
      removeItem: (productId, size, color) => set((state) => ({
        items: state.items.filter(
          (i) => !(i.productId === productId && i.size === size && i.color === color)
        ),
      })),
      updateQuantity: (productId, size, color, quantity) => set((state) => ({
        items: quantity <= 0
          ? state.items.filter((i) => !(i.productId === productId && i.size === size && i.color === color))
          : state.items.map((i) =>
              i.productId === productId && i.size === size && i.color === color
                ? { ...i, quantity }
                : i
            ),
      })),
      clearCart: () => set({ items: [], couponCode: null }),
      applyCoupon: (code) => set({ couponCode: code }),
      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: 'chunmun-cart' }
  )
);

interface WishlistState {
  items: WishlistItem[];
  toggleItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (productId) => set((state) => {
        const exists = state.items.find((i) => i.productId === productId);
        if (exists) {
          return { items: state.items.filter((i) => i.productId !== productId) };
        }
        return { items: [...state.items, { productId, addedAt: new Date().toISOString() }] };
      }),
      isInWishlist: (productId) => !!get().items.find((i) => i.productId === productId),
      clearWishlist: () => set({ items: [] }),
    }),
    { name: 'chunmun-wishlist' }
  )
);

interface AddressState {
  addresses: Address[];
  addAddress: (address: Address) => void;
  updateAddress: (id: string, data: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefault: (id: string) => void;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      addresses: [],
      addAddress: (address) => set((state) => ({
        addresses: state.addresses.length === 0
          ? [{ ...address, isDefault: true }]
          : [...state.addresses, address],
      })),
      updateAddress: (id, data) => set((state) => ({
        addresses: state.addresses.map((a) => (a.id === id ? { ...a, ...data } : a)),
      })),
      deleteAddress: (id) => set((state) => ({
        addresses: state.addresses.filter((a) => a.id !== id),
      })),
      setDefault: (id) => set((state) => ({
        addresses: state.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
      })),
    }),
    { name: 'chunmun-addresses' }
  )
);

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [...demoOrders],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
      updateOrderStatus: (id, status) => set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      })),
    }),
    { name: 'chunmun-orders' }
  )
);

interface FilterStore {
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
}

const defaultFilters: FilterState = {
  categories: [],
  ageGroups: [],
  colors: [],
  sizes: [],
  priceRange: [0, 5000],
  sortBy: 'popularity',
  searchQuery: '',
};

export const useFilterStore = create<FilterStore>()((set) => ({
  filters: defaultFilters,
  setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  resetFilters: () => set({ filters: defaultFilters }),
}));

interface RecentlyViewedState {
  productIds: string[];
  addProduct: (productId: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      productIds: [],
      addProduct: (productId) => set((state) => ({
        productIds: [productId, ...state.productIds.filter((id) => id !== productId)].slice(0, 12),
      })),
    }),
    { name: 'chunmun-recently-viewed' }
  )
);

interface UIState {
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
}));
