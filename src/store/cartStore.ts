import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Watch } from '@/data/watches';

interface CartItem {
  watch: Watch;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  wishlist: string[];
  addToCart: (watch: Watch, quantity?: number) => void;
  removeFromCart: (watchId: string) => void;
  updateQuantity: (watchId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (watchId: string) => void;
  isInWishlist: (watchId: string) => boolean;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      addToCart: (watch, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((item) => item.watch.id === watch.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.watch.id === watch.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return { items: [...state.items, { watch, quantity }] };
        });
      },
      removeFromCart: (watchId) => {
        set((state) => ({
          items: state.items.filter((item) => item.watch.id !== watchId),
        }));
      },
      updateQuantity: (watchId, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.watch.id === watchId ? { ...item, quantity } : item
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      toggleWishlist: (watchId) => {
        set((state) => ({
          wishlist: state.wishlist.includes(watchId)
            ? state.wishlist.filter((id) => id !== watchId)
            : [...state.wishlist, watchId],
        }));
      },
      isInWishlist: (watchId) => get().wishlist.includes(watchId),
      getCartTotal: () =>
        get().items.reduce(
          (total, item) =>
            total + (item.watch.megaSalePrice || item.watch.salePrice || item.watch.price) * item.quantity,
          0
        ),
      getCartCount: () =>
        get().items.reduce((count, item) => count + item.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
);
