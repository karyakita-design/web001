import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_USER_PROFILE,
  PRODUCTS,
} from '../data/catalog';
import {
  AccountTab,
  AppPage,
  CartItem,
  CatalogFilters,
  CategoryId,
  EditorialStory,
  OrderRecord,
  PaymentPreference,
  Product,
  ProductReview,
  SavedAddress,
  UserProfile,
} from '../types/commerce';

const STORAGE_KEY = 'veld_commerce_state_v1';

export const DEFAULT_FILTERS: CatalogFilters = {
  category: 'all',
  collection: 'all',
  query: '',
  brands: [],
  materials: [],
  minPrice: 0,
  maxPrice: 700,
  minRating: 0,
  inStockOnly: false,
  onSaleOnly: false,
  sort: 'featured',
};

interface PersistedState {
  cart: CartItem[];
  savedForLater: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  recentSearches: string[];
  promoCode: string;
  userProfile: UserProfile;
  addresses: SavedAddress[];
  payments: PaymentPreference[];
  orders: OrderRecord[];
  customReviews: Record<string, ProductReview[]>;
  theme: 'light' | 'dark';
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        savedForLater: Array.isArray(parsed.savedForLater) ? parsed.savedForLater : [],
        wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : ['prod-krono-watch', 'prod-luma-lamp'],
        recentlyViewed: Array.isArray(parsed.recentlyViewed)
          ? parsed.recentlyViewed
          : ['prod-auralis-anc', 'prod-luma-lamp', 'prod-nero-tote'],
        recentSearches: Array.isArray(parsed.recentSearches)
          ? parsed.recentSearches
          : ['Titanium Watch', 'Alabaster Lamp'],
        promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : '',
        userProfile: parsed.userProfile ?? INITIAL_USER_PROFILE,
        addresses: Array.isArray(parsed.addresses) && parsed.addresses.length > 0 ? parsed.addresses : INITIAL_ADDRESSES,
        payments: Array.isArray(parsed.payments) && parsed.payments.length > 0 ? parsed.payments : INITIAL_PAYMENTS,
        orders: Array.isArray(parsed.orders) && parsed.orders.length > 0 ? parsed.orders : INITIAL_ORDERS,
        customReviews: parsed.customReviews ?? {},
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    }
  } catch {
    // Fallback to clean initial storefront state if storage is unavailable
  }

  return {
    cart: [
      {
        productId: 'prod-auralis-anc',
        variantId: 'v-aur-graphite',
        quantity: 1,
      },
    ],
    savedForLater: [],
    wishlist: ['prod-krono-watch', 'prod-luma-lamp'],
    recentlyViewed: ['prod-auralis-anc', 'prod-luma-lamp', 'prod-nero-tote'],
    recentSearches: ['Titanium Watch', 'Alabaster Lamp'],
    promoCode: '',
    userProfile: INITIAL_USER_PROFILE,
    addresses: INITIAL_ADDRESSES,
    payments: INITIAL_PAYMENTS,
    orders: INITIAL_ORDERS,
    customReviews: {},
    theme: 'light',
  };
}

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  page: AppPage;
  activeProductId: string;
  accountTab: AccountTab;
  selectedOrderId: string;
  filters: CatalogFilters;
  products: Product[];
  cart: CartItem[];
  savedForLater: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  recentSearches: string[];
  promoCode: string;
  promoMessage: string | null;
  userProfile: UserProfile;
  addresses: SavedAddress[];
  payments: PaymentPreference[];
  orders: OrderRecord[];
  theme: 'light' | 'dark';
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  quickViewProductId: string | null;
  activeStory: EditorialStory | null;
  toast: ToastMessage | null;
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartShipping: number;
  cartTax: number;
  cartGrandTotal: number;
  navigateHome: () => void;
  navigateCatalog: (partial?: Partial<CatalogFilters>) => void;
  navigateProduct: (productId: string) => void;
  navigateCart: () => void;
  navigateCheckout: () => void;
  navigateAccount: (tab?: AccountTab, orderId?: string) => void;
  setFilters: React.Dispatch<React.SetStateAction<CatalogFilters>>;
  resetFilters: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProductId: (productId: string | null) => void;
  setActiveStory: (story: EditorialStory | null) => void;
  addToCart: (productId: string, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  saveItemForLater: (productId: string, variantId: string) => void;
  moveSavedToCart: (productId: string, variantId: string) => void;
  removeSavedItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  recordSearch: (term: string) => void;
  clearRecentSearches: () => void;
  addReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  updateUserProfile: (next: UserProfile) => void;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  addPayment: (payment: Omit<PaymentPreference, 'id'>) => void;
  removePayment: (id: string) => void;
  setDefaultPayment: (id: string) => void;
  placeOrder: (payload: {
    shippingAddress: SavedAddress;
    deliveryMethod: string;
    deliveryCost: number;
    paymentMethod: string;
  }) => OrderRecord;
  toggleTheme: () => void;
  showToast: (text: string) => void;
  getProductById: (id: string) => Product | undefined;
  getVariantUnitPrice: (product: Product, variantId: string) => number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadInitialState());
  const [page, setPage] = useState<AppPage>('home');
  const [activeProductId, setActiveProductId] = useState<string>(PRODUCTS[0].id);
  const [accountTab, setAccountTab] = useState<AccountTab>('profile');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    () => loadInitialState().orders[0]?.id ?? INITIAL_ORDERS[0].id
  );
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<EditorialStory | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage write errors in restricted frames
    }
  }, [persisted]);

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 3200);
  };

  const products = useMemo(() => {
    return PRODUCTS.map((product) => {
      const extra = persisted.customReviews[product.id] ?? [];
      if (extra.length === 0) return product;
      const mergedReviews = [...extra, ...product.reviews];
      const totalRating =
        product.rating * product.reviewCount +
        extra.reduce((acc, item) => acc + item.rating, 0);
      const nextCount = product.reviewCount + extra.length;
      return {
        ...product,
        reviews: mergedReviews,
        reviewCount: nextCount,
        rating: Number((totalRating / nextCount).toFixed(1)),
      };
    });
  }, [persisted.customReviews]);

  const getProductById = (id: string) => products.find((p) => p.id === id);

  const getVariantUnitPrice = (product: Product, variantId: string) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    return Math.max(1, product.price + (variant?.priceDelta ?? 0));
  };

  const cartCount = useMemo(
    () => persisted.cart.reduce((sum, item) => sum + item.quantity, 0),
    [persisted.cart]
  );

  const cartSubtotal = useMemo(() => {
    return persisted.cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + getVariantUnitPrice(product, item.variantId) * item.quantity;
    }, 0);
  }, [persisted.cart, products]);

  const cartDiscount = useMemo(() => {
    const code = persisted.promoCode.trim().toUpperCase();
    if (code === 'VELD10') {
      return Number((cartSubtotal * 0.1).toFixed(2));
    }
    return 0;
  }, [cartSubtotal, persisted.promoCode]);

  const cartShipping = useMemo(() => {
    if (persisted.cart.length === 0) return 0;
    const code = persisted.promoCode.trim().toUpperCase();
    if (code === 'FREESHIP' || cartSubtotal >= 300) return 0;
    return 14;
  }, [cartSubtotal, persisted.cart.length, persisted.promoCode]);

  const cartTax = useMemo(() => {
    const taxable = Math.max(0, cartSubtotal - cartDiscount);
    return Number((taxable * 0.08).toFixed(2));
  }, [cartSubtotal, cartDiscount]);

  const cartGrandTotal = useMemo(
    () => Number((Math.max(0, cartSubtotal - cartDiscount) + cartShipping + cartTax).toFixed(2)),
    [cartSubtotal, cartDiscount, cartShipping, cartTax]
  );

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    setPage('home');
    setSearchOpen(false);
    setCartDrawerOpen(false);
    scrollTop();
  };

  const navigateCatalog = (partial?: Partial<CatalogFilters>) => {
    setFilters({
      ...DEFAULT_FILTERS,
      ...partial,
    });
    setPage('catalog');
    setSearchOpen(false);
    setCartDrawerOpen(false);
    scrollTop();
  };

  const navigateProduct = (productId: string) => {
    setActiveProductId(productId);
    setPersisted((prev) => ({
      ...prev,
      recentlyViewed: [productId, ...prev.recentlyViewed.filter((id) => id !== productId)].slice(0, 6),
    }));
    setPage('product');
    setSearchOpen(false);
    setQuickViewProductId(null);
    setActiveStory(null);
    scrollTop();
  };

  const navigateCart = () => {
    setPage('cart');
    setCartDrawerOpen(false);
    setSearchOpen(false);
    scrollTop();
  };

  const navigateCheckout = () => {
    setPage('checkout');
    setCartDrawerOpen(false);
    setSearchOpen(false);
    scrollTop();
  };

  const navigateAccount = (tab: AccountTab = 'profile', orderId?: string) => {
    setAccountTab(tab);
    if (orderId) {
      setSelectedOrderId(orderId);
    }
    setPage('account');
    setCartDrawerOpen(false);
    setSearchOpen(false);
    scrollTop();
  };

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const addToCart = (
    productId: string,
    variantId?: string,
    quantity = 1,
    openDrawer = true
  ) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const chosenVariant =
      product.variants.find((v) => v.id === variantId) ??
      product.variants.find((v) => v.inStock) ??
      product.variants[0];

    if (!chosenVariant || !chosenVariant.inStock) {
      showToast('Selected edition is currently out of stock.');
      return;
    }

    setPersisted((prev) => {
      const idx = prev.cart.findIndex(
        (item) => item.productId === productId && item.variantId === chosenVariant.id
      );
      if (idx >= 0) {
        const updated = [...prev.cart];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(10, updated[idx].quantity + quantity),
        };
        return { ...prev, cart: updated };
      }
      return {
        ...prev,
        cart: [...prev.cart, { productId, variantId: chosenVariant.id, quantity }],
      };
    });

    showToast(`Added ${product.name} to bag.`);
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
  };

  const updateCartQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setPersisted((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: Math.min(10, quantity) }
          : item
      ),
    }));
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setPersisted((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      ),
    }));
  };

  const saveItemForLater = (productId: string, variantId: string) => {
    setPersisted((prev) => {
      const target = prev.cart.find(
        (item) => item.productId === productId && item.variantId === variantId
      );
      if (!target) return prev;
      const alreadySaved = prev.savedForLater.some(
        (item) => item.productId === productId && item.variantId === variantId
      );
      return {
        ...prev,
        cart: prev.cart.filter(
          (item) => !(item.productId === productId && item.variantId === variantId)
        ),
        savedForLater: alreadySaved ? prev.savedForLater : [target, ...prev.savedForLater],
      };
    });
    showToast('Item moved to Saved for Later.');
  };

  const moveSavedToCart = (productId: string, variantId: string) => {
    setPersisted((prev) => {
      const target = prev.savedForLater.find(
        (item) => item.productId === productId && item.variantId === variantId
      );
      if (!target) return prev;
      const existingIdx = prev.cart.findIndex(
        (item) => item.productId === productId && item.variantId === variantId
      );
      const nextCart =
        existingIdx >= 0
          ? prev.cart.map((item, i) =>
              i === existingIdx ? { ...item, quantity: Math.min(10, item.quantity + target.quantity) } : item
            )
          : [...prev.cart, target];
      return {
        ...prev,
        cart: nextCart,
        savedForLater: prev.savedForLater.filter(
          (item) => !(item.productId === productId && item.variantId === variantId)
        ),
      };
    });
    showToast('Moved back to shopping bag.');
  };

  const removeSavedItem = (productId: string, variantId: string) => {
    setPersisted((prev) => ({
      ...prev,
      savedForLater: prev.savedForLater.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      ),
    }));
  };

  const clearCart = () => {
    setPersisted((prev) => ({ ...prev, cart: [], promoCode: '' }));
    setPromoMessage(null);
  };

  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setPersisted((prev) => {
      const exists = prev.wishlist.includes(productId);
      const nextWishlist = exists
        ? prev.wishlist.filter((id) => id !== productId)
        : [productId, ...prev.wishlist];
      showToast(
        exists
          ? `Removed ${product?.name ?? 'item'} from wishlist.`
          : `Saved ${product?.name ?? 'item'} to wishlist.`
      );
      return { ...prev, wishlist: nextWishlist };
    });
  };

  const applyPromoCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setPromoMessage('Enter a promo code to apply.');
      return { ok: false, message: 'Enter a promo code to apply.' };
    }
    if (normalized === 'VELD10') {
      setPersisted((prev) => ({ ...prev, promoCode: 'VELD10' }));
      setPromoMessage('Code VELD10 applied: 10% off merchandise subtotal.');
      return { ok: true, message: 'Code VELD10 applied: 10% off merchandise subtotal.' };
    }
    if (normalized === 'FREESHIP') {
      setPersisted((prev) => ({ ...prev, promoCode: 'FREESHIP' }));
      setPromoMessage('Code FREESHIP applied: complimentary standard shipping.');
      return { ok: true, message: 'Code FREESHIP applied: complimentary standard shipping.' };
    }
    setPromoMessage('Code not recognized. Try VELD10 or FREESHIP.');
    return { ok: false, message: 'Code not recognized. Try VELD10 or FREESHIP.' };
  };

  const clearPromoCode = () => {
    setPersisted((prev) => ({ ...prev, promoCode: '' }));
    setPromoMessage(null);
  };

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setPersisted((prev) => ({
      ...prev,
      recentSearches: [
        clean,
        ...prev.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 5),
    }));
  };

  const clearRecentSearches = () => {
    setPersisted((prev) => ({ ...prev, recentSearches: [] }));
  };

  const addReview = (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => {
    const entry: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setPersisted((prev) => ({
      ...prev,
      customReviews: {
        ...prev.customReviews,
        [productId]: [entry, ...(prev.customReviews[productId] ?? [])],
      },
    }));
    showToast('Your review has been published.');
  };

  const updateUserProfile = (next: UserProfile) => {
    setPersisted((prev) => ({ ...prev, userProfile: next }));
    showToast('Profile settings saved.');
  };

  const addAddress = (address: Omit<SavedAddress, 'id'>) => {
    const id = `addr-${Date.now()}`;
    setPersisted((prev) => {
      const base = address.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      return {
        ...prev,
        addresses: [{ ...address, id }, ...base],
      };
    });
    showToast('Address added to your account.');
  };

  const removeAddress = (id: string) => {
    setPersisted((prev) => {
      const remaining = prev.addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, addresses: remaining };
    });
  };

  const setDefaultAddress = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
    showToast('Default delivery address updated.');
  };

  const addPayment = (payment: Omit<PaymentPreference, 'id'>) => {
    const id = `pay-${Date.now()}`;
    setPersisted((prev) => {
      const base = payment.isDefault
        ? prev.payments.map((p) => ({ ...p, isDefault: false }))
        : prev.payments;
      return {
        ...prev,
        payments: [{ ...payment, id }, ...base],
      };
    });
    showToast('Payment preference saved.');
  };

  const removePayment = (id: string) => {
    setPersisted((prev) => {
      const remaining = prev.payments.filter((p) => p.id !== id);
      if (remaining.length > 0 && !remaining.some((p) => p.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, payments: remaining };
    });
  };

  const setDefaultPayment = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => ({ ...p, isDefault: p.id === id })),
    }));
    showToast('Default payment preference updated.');
  };

  const placeOrder = ({
    shippingAddress,
    deliveryMethod,
    deliveryCost,
    paymentMethod,
  }: {
    shippingAddress: SavedAddress;
    deliveryMethod: string;
    deliveryCost: number;
    paymentMethod: string;
  }) => {
    const orderNumber = `VLD-2026-${Math.floor(5000 + Math.random() * 4900)}`;
    const today = new Date().toISOString().slice(0, 10);
    const estDate = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    const items = persisted.cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
        return {
          productId: product.id,
          name: product.name,
          variantLabel: variant.label,
          unitPrice: getVariantUnitPrice(product, variant.id),
          quantity: item.quantity,
          image: product.image,
          illustrationKey: product.illustrationKey,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const effectiveShipping =
      persisted.promoCode.trim().toUpperCase() === 'FREESHIP' ? 0 : deliveryCost;
    const total = Number(
      (Math.max(0, cartSubtotal - cartDiscount) + effectiveShipping + cartTax).toFixed(2)
    );

    const record: OrderRecord = {
      id: orderNumber,
      placedAt: today,
      status: 'Order Placed',
      estimatedDelivery: estDate,
      shippingAddress,
      deliveryMethod,
      paymentMethod,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      shippingCost: effectiveShipping,
      tax: cartTax,
      total,
      items,
      timeline: [
        {
          stage: 'Order Placed',
          date: 'Just now',
          note: 'Simulated order recorded in storefront session.',
          completed: true,
        },
        {
          stage: 'Processing',
          date: 'Pending',
          note: 'Preparing items for protective packaging.',
          completed: false,
        },
        {
          stage: 'Shipped',
          date: 'Pending',
          note: `Assigned to ${deliveryMethod}.`,
          completed: false,
        },
        {
          stage: 'Delivered',
          date: `Est. ${estDate}`,
          note: 'Awaiting handoff at destination address.',
          completed: false,
        },
      ],
    };

    setPersisted((prev) => ({
      ...prev,
      orders: [record, ...prev.orders],
      cart: [],
      promoCode: '',
    }));
    setSelectedOrderId(orderNumber);
    setPromoMessage(null);
    return record;
  };

  const toggleTheme = () => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const value: StoreContextValue = {
    page,
    activeProductId,
    accountTab,
    selectedOrderId,
    filters,
    products,
    cart: persisted.cart,
    savedForLater: persisted.savedForLater,
    wishlist: persisted.wishlist,
    recentlyViewed: persisted.recentlyViewed,
    recentSearches: persisted.recentSearches,
    promoCode: persisted.promoCode,
    promoMessage,
    userProfile: persisted.userProfile,
    addresses: persisted.addresses,
    payments: persisted.payments,
    orders: persisted.orders,
    theme: persisted.theme,
    isCartDrawerOpen,
    isSearchOpen,
    quickViewProductId,
    activeStory,
    toast,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartGrandTotal,
    navigateHome,
    navigateCatalog,
    navigateProduct,
    navigateCart,
    navigateCheckout,
    navigateAccount,
    setFilters,
    resetFilters,
    setCartDrawerOpen,
    setSearchOpen,
    setQuickViewProductId,
    setActiveStory,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    clearCart,
    toggleWishlist,
    applyPromoCode,
    clearPromoCode,
    recordSearch,
    clearRecentSearches,
    addReview,
    updateUserProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    addPayment,
    removePayment,
    setDefaultPayment,
    placeOrder,
    toggleTheme,
    showToast,
    getProductById,
    getVariantUnitPrice,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

export function formatMoney(amount: number) {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getCategoryLabel(categoryId: CategoryId): string {
  const map: Record<CategoryId, string> = {
    electronics: 'Electronics',
    fashion: 'Fashion',
    'home-living': 'Home & Living',
    accessories: 'Accessories',
    lifestyle: 'Lifestyle',
    sports: 'Sports',
    beauty: 'Beauty',
  };
  return map[categoryId];
}
