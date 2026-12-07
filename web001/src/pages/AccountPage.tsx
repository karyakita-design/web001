import { useState } from 'react';
import {
  Check,
  CreditCard,
  Heart,
  MapPin,
  Package,
  Settings,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { formatMoney, useStore } from '../context/StoreContext';
import { AccountTab, OrderStatus } from '../types/commerce';
import { ProductVisual } from '../components/ProductVisual';

const TRACK_STAGES: OrderStatus[] = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];

export function AccountPage() {
  const {
    accountTab,
    selectedOrderId,
    userProfile,
    orders,
    wishlist,
    addresses,
    payments,
    theme,
    navigateAccount,
    navigateProduct,
    navigateCatalog,
    getProductById,
    addToCart,
    toggleWishlist,
    updateUserProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    addPayment,
    removePayment,
    setDefaultPayment,
    toggleTheme,
  } = useStore();

  const [profileForm, setProfileForm] = useState(userProfile);
  const [trackingId, setTrackingId] = useState(selectedOrderId || orders[0]?.id || '');

  // New Address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: '',
    fullName: userProfile.fullName,
    phone: userProfile.phone,
    street: '',
    city: '',
    region: '',
    postalCode: '',
    country: 'Indonesia',
    isDefault: false,
  });
  const [addrError, setAddrError] = useState('');

  // New Payment form
  const [showPayForm, setShowPayForm] = useState(false);
  const [newPay, setNewPay] = useState({
    type: 'card' as 'card' | 'bank' | 'cod',
    label: '',
    detail: '',
    isDefault: false,
  });

  const activeOrder =
    orders.find((o) => o.id === (selectedOrderId || trackingId)) ?? orders[0];

  const wishlistProducts = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const navItems: Array<{ id: AccountTab; label: string; icon: typeof User }> = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: 'Order History', icon: Package },
    { id: 'tracking', label: 'Order Tracking', icon: Truck },
    { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'payments', label: 'Payment Preferences', icon: CreditCard },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(profileForm);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.label.trim() || !newAddr.street.trim() || !newAddr.city.trim()) {
      setAddrError('Fill in address label, street, and city.');
      return;
    }
    setAddrError('');
    addAddress(newAddr);
    setNewAddr({
      label: '',
      fullName: userProfile.fullName,
      phone: userProfile.phone,
      street: '',
      city: '',
      region: '',
      postalCode: '',
      country: 'Indonesia',
      isDefault: false,
    });
    setShowAddrForm(false);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPay.label.trim() || !newPay.detail.trim()) return;
    addPayment(newPay);
    setNewPay({ type: 'card', label: '', detail: '', isDefault: false });
    setShowPayForm(false);
  };

  const initials = userProfile.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium text-[var(--text-muted)]">Client Account</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--accent)] text-sm font-semibold text-white"
            >
              {initials}
            </div>
            <div>
              <h1 className="font-display text-2xl font-medium text-[var(--text-primary)] sm:text-3xl">
                {userProfile.fullName}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                {userProfile.email} · {userProfile.location}
              </p>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {orders.length} Orders · {wishlist.length} Saved Objects
          </p>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Minimalist Sidebar Navigation */}
        <nav aria-label="Account sections" className="lg:col-span-3">
          <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = accountTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateAccount(item.id)}
                  className={`inline-flex min-h-[44px] items-center gap-3 rounded-md px-3.5 text-left text-sm font-medium transition-colors whitespace-nowrap shrink-0 lg:w-full ${
                    active
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Dashboard Panel */}
        <div className="lg:col-span-9">
          {/* 1. Profile */}
          {accountTab === 'profile' && (
            <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Personal Details
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Contact information used across checkout and courier delivery notifications.
              </p>

              <form onSubmit={handleSaveProfile} className="mt-6 grid max-w-2xl gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prof-name"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, fullName: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-email"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-phone"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-location"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    City & Region
                  </label>
                  <input
                    id="prof-location"
                    type="text"
                    value={profileForm.location}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, location: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* 2. Order History */}
          {accountTab === 'orders' && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  Order History
                </h2>
                <span className="text-xs text-[var(--text-muted)]">
                  Includes sample & session demo orders
                </span>
              </div>

              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <p className="font-mono-code text-sm font-semibold text-[var(--text-primary)]">
                        {order.id}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Placed {order.placedAt} · {order.deliveryMethod} · Status:{' '}
                        <span className="font-semibold text-[var(--accent-ink)]">
                          {order.status}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="tabular-price text-base font-semibold text-[var(--text-primary)]">
                        {formatMoney(order.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTrackingId(order.id);
                          navigateAccount('tracking', order.id);
                        }}
                        className="min-h-[40px] rounded-md border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        Track Shipment
                      </button>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-3">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}-${item.variantLabel}`}
                        className="flex items-center gap-4"
                      >
                        <div className="w-16 shrink-0 overflow-hidden rounded-sm">
                          <ProductVisual
                            src={item.image}
                            illustrationKey={item.illustrationKey}
                            alt={item.name}
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => navigateProduct(item.productId)}
                            className="truncate text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                          >
                            {item.name}
                          </button>
                          <p className="text-xs text-[var(--text-muted)]">
                            {item.variantLabel} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="tabular-price text-sm font-medium text-[var(--text-primary)]">
                          {formatMoney(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </section>
          )}

          {/* 3. Order Tracking */}
          {accountTab === 'tracking' && activeOrder && (
            <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                    Order Tracking
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Estimated delivery: {activeOrder.estimatedDelivery} · {activeOrder.deliveryMethod}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="track-order-select"
                    className="block text-xs font-medium text-[var(--text-muted)]"
                  >
                    Select Order
                  </label>
                  <select
                    id="track-order-select"
                    value={activeOrder.id}
                    onChange={(e) => {
                      setTrackingId(e.target.value);
                      navigateAccount('tracking', e.target.value);
                    }}
                    className="font-mono-code mt-1 min-h-[40px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                  >
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} ({o.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4-Stage Visual Progress */}
              <div className="mt-8 grid gap-4 sm:grid-cols-4">
                {TRACK_STAGES.map((stage, index) => {
                  const stageIdx = TRACK_STAGES.indexOf(activeOrder.status);
                  const reached = index <= stageIdx;
                  const entry = activeOrder.timeline.find((t) => t.stage === stage);

                  return (
                    <div
                      key={stage}
                      className={`border-t-2 pt-4 ${
                        reached ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            reached
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {reached ? <Check size={13} aria-hidden="true" /> : index + 1}
                        </span>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {stage}
                        </p>
                      </div>
                      <p className="font-mono-code mt-2 text-[11px] text-[var(--text-muted)]">
                        {entry?.date ?? 'Pending'}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {entry?.note}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 grid gap-6 border-t border-[var(--border-subtle)] pt-6 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Destination Address
                  </p>
                  <p className="mt-1.5 text-[var(--text-secondary)]">
                    {activeOrder.shippingAddress.fullName}
                    <br />
                    {activeOrder.shippingAddress.street}
                    <br />
                    {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.postalCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Order Value
                  </p>
                  <p className="tabular-price mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
                    {formatMoney(activeOrder.total)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{activeOrder.paymentMethod}</p>
                </div>
              </div>
            </section>
          )}

          {/* 4. Wishlist */}
          {accountTab === 'wishlist' && (
            <section>
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Saved Wishlist ({wishlistProducts.length})
              </h2>

              {wishlistProducts.length === 0 ? (
                <div className="mt-6 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
                  <p className="font-display text-xl text-[var(--text-primary)]">
                    No saved objects yet
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    Tap the heart button on any product card to bookmark items here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateCatalog()}
                    className="mt-5 min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistProducts.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => navigateProduct(item.id)}
                          className="block w-full overflow-hidden rounded-sm"
                        >
                          <ProductVisual
                            src={item.image}
                            illustrationKey={item.illustrationKey}
                            alt={item.name}
                            aspectClass="aspect-[4/3]"
                          />
                        </button>
                        <p className="mt-3 text-xs text-[var(--text-muted)]">{item.brand}</p>
                        <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                          <button
                            type="button"
                            onClick={() => navigateProduct(item.id)}
                            className="text-left hover:text-[var(--accent-ink)]"
                          >
                            {item.name}
                          </button>
                        </h3>
                        <p className="tabular-price mt-1 text-sm font-semibold text-[var(--text-primary)]">
                          {formatMoney(item.price)}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          disabled={!item.inStock}
                          onClick={() => addToCart(item.id)}
                          className="min-h-[40px] flex-1 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                        >
                          {item.inStock ? 'Add to Bag' : 'Out of Stock'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item.id)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--danger)]"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 5. Saved Addresses */}
          {accountTab === 'addresses' && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="min-h-[42px] rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  {showAddrForm ? 'Cancel' : 'Add New Address'}
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="grid gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:grid-cols-2"
                >
                  <div>
                    <label htmlFor="addr-label" className="block text-xs font-medium">
                      Address Label
                    </label>
                    <input
                      id="addr-label"
                      type="text"
                      value={newAddr.label}
                      onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                      placeholder="e.g. Weekend House"
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-recipient" className="block text-xs font-medium">
                      Recipient Name
                    </label>
                    <input
                      id="addr-recipient"
                      type="text"
                      value={newAddr.fullName}
                      onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="addr-street" className="block text-xs font-medium">
                      Street Address
                    </label>
                    <input
                      id="addr-street"
                      type="text"
                      value={newAddr.street}
                      onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-city" className="block text-xs font-medium">
                      City
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-postal" className="block text-xs font-medium">
                      Postal Code
                    </label>
                    <input
                      id="addr-postal"
                      type="text"
                      value={newAddr.postalCode}
                      onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  {addrError && (
                    <p className="text-xs text-[var(--danger)] sm:col-span-2">{addrError}</p>
                  )}
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <article
                    key={addr.id}
                    className="flex flex-col justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {addr.label}
                        </h3>
                        {addr.isDefault && (
                          <span className="text-xs font-medium text-[var(--accent-ink)]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">
                        {addr.fullName}
                        <br />
                        {addr.street}
                        <br />
                        {addr.city}, {addr.postalCode}
                        <br />
                        {addr.country} · {addr.phone}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs font-medium">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-[var(--accent-ink)] hover:underline underline-offset-4"
                        >
                          Set as Default
                        </button>
                      )}
                      {addresses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAddress(addr.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 6. Payment Preferences */}
          {accountTab === 'payments' && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                    Payment Preferences
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Demo payment labels stored locally in your browser session.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayForm((v) => !v)}
                  className="min-h-[42px] rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  {showPayForm ? 'Cancel' : 'Add Demo Method'}
                </button>
              </div>

              {showPayForm && (
                <form
                  onSubmit={handleAddPayment}
                  className="grid gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:grid-cols-2"
                >
                  <div>
                    <label htmlFor="pref-label" className="block text-xs font-medium">
                      Method Label
                    </label>
                    <input
                      id="pref-label"
                      type="text"
                      value={newPay.label}
                      onChange={(e) => setNewPay({ ...newPay, label: e.target.value })}
                      placeholder="e.g. Demo Mastercard 8812"
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pref-detail" className="block text-xs font-medium">
                      Note / Expiry
                    </label>
                    <input
                      id="pref-detail"
                      type="text"
                      value={newPay.detail}
                      onChange={(e) => setNewPay({ ...newPay, detail: e.target.value })}
                      placeholder="e.g. Expires 11/2028"
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white"
                    >
                      Save Preference
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {pay.label}{' '}
                        {pay.isDefault && (
                          <span className="ml-2 text-xs font-medium text-[var(--accent-ink)]">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">{pay.detail}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium">
                      {!pay.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultPayment(pay.id)}
                          className="text-[var(--accent-ink)] hover:underline underline-offset-4"
                        >
                          Make Default
                        </button>
                      )}
                      {payments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePayment(pay.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Account Settings */}
          {accountTab === 'settings' && (
            <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Account & Display Settings
              </h2>

              <div className="mt-6 divide-y divide-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Interface Appearance
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Active theme: {theme === 'dark' ? 'Obsidian Dark' : 'Mineral Alabaster Light'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="min-h-[42px] rounded-md border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Order Shipment Notifications
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Receive email updates when shipment stages advance.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={userProfile.orderAlerts}
                      onChange={(e) =>
                        updateUserProfile({ ...userProfile, orderAlerts: e.target.checked })
                      }
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>{userProfile.orderAlerts ? 'Enabled' : 'Disabled'}</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Editorial Journal Dispatch
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Monthly notes on new collections and material essays.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={userProfile.newsletterOptIn}
                      onChange={(e) =>
                        updateUserProfile({
                          ...userProfile,
                          newsletterOptIn: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>{userProfile.newsletterOptIn ? 'Subscribed' : 'Unsubscribed'}</span>
                  </label>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
