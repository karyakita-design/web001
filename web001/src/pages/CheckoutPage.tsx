import { useState } from 'react';
import { Check } from 'lucide-react';
import { formatMoney, useStore } from '../context/StoreContext';
import { OrderRecord, SavedAddress } from '../types/commerce';
import { ProductVisual } from '../components/ProductVisual';

type CheckoutStep = 1 | 2 | 3 | 4 | 5;

const DELIVERY_OPTIONS = [
  {
    id: 'standard',
    name: 'Standard Tracked Courier',
    eta: '3 to 5 business days',
    cost: 14,
  },
  {
    id: 'express',
    name: 'Express Air Courier',
    eta: '1 to 2 business days',
    cost: 28,
  },
  {
    id: 'pickup',
    name: 'Studio Showroom Pickup',
    eta: 'Ready within 24 hours',
    cost: 0,
  },
];

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    cartTax,
    promoCode,
    addresses,
    payments,
    getProductById,
    getVariantUnitPrice,
    placeOrder,
    navigateCatalog,
    navigateCart,
    navigateAccount,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [step, setStep] = useState<CheckoutStep>(1);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddr?.id ?? 'custom');
  const [formAddress, setFormAddress] = useState<Omit<SavedAddress, 'id' | 'isDefault'>>({
    label: defaultAddr?.label ?? 'Shipping Destination',
    fullName: defaultAddr?.fullName ?? '',
    phone: defaultAddr?.phone ?? '',
    street: defaultAddr?.street ?? '',
    city: defaultAddr?.city ?? '',
    region: defaultAddr?.region ?? '',
    postalCode: defaultAddr?.postalCode ?? '',
    country: defaultAddr?.country ?? 'Indonesia',
  });

  const [deliveryId, setDeliveryId] = useState<string>('standard');
  const [paymentChoice, setPaymentChoice] = useState<'card' | 'bank' | 'cod'>('card');
  const [cardHolder, setCardHolder] = useState(defaultAddr?.fullName ?? '');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('421');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];
  const computedShipping =
    promoCode.trim().toUpperCase() === 'FREESHIP' ||
    (deliveryId === 'standard' && cartSubtotal >= 300)
      ? 0
      : selectedDelivery.cost;
  const computedTotal = Number(
    (Math.max(0, cartSubtotal - cartDiscount) + computedShipping + cartTax).toFixed(2)
  );

  const handleSelectSavedAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setFormAddress({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      region: addr.region,
      postalCode: addr.postalCode,
      country: addr.country,
    });
    setErrors({});
  };

  const validateShipping = () => {
    const nextErrors: Record<string, string> = {};
    if (!formAddress.fullName.trim()) nextErrors.fullName = 'Recipient full name is required.';
    if (!formAddress.phone.trim() || formAddress.phone.trim().length < 7) {
      nextErrors.phone = 'Enter a valid contact phone number.';
    }
    if (!formAddress.street.trim()) nextErrors.street = 'Street address is required.';
    if (!formAddress.city.trim()) nextErrors.city = 'City is required.';
    if (!formAddress.postalCode.trim()) nextErrors.postalCode = 'Postal code is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validatePayment = () => {
    if (paymentChoice !== 'card') {
      setErrors({});
      return true;
    }
    const nextErrors: Record<string, string> = {};
    if (!cardHolder.trim()) nextErrors.cardHolder = 'Cardholder name is required.';
    const digits = cardNumber.replace(/\s+/g, '');
    if (digits.length < 12) nextErrors.cardNumber = 'Enter a 16-digit demo card number.';
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) nextErrors.cardExpiry = 'Use MM/YY format.';
    if (cardCvc.trim().length < 3) nextErrors.cardCvc = 'Enter a 3 or 4 digit security code.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleConfirmOrder = () => {
    const paymentSummary =
      paymentChoice === 'card'
        ? `Demo Card ending in ${cardNumber.replace(/\s+/g, '').slice(-4)}`
        : paymentChoice === 'bank'
          ? 'Virtual Bank Transfer (Demo)'
          : 'Cash on Delivery (Demo)';

    const record = placeOrder({
      shippingAddress: {
        ...formAddress,
        id: selectedAddressId,
        isDefault: false,
      },
      deliveryMethod: selectedDelivery.name,
      deliveryCost: computedShipping,
      paymentMethod: paymentSummary,
    });
    setConfirmedOrder(record);
    setStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (cart.length === 0 && !confirmedOrder) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)]">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Add an item to your shopping bag before starting checkout.
        </p>
        <button
          type="button"
          onClick={() => navigateCatalog()}
          className="mt-6 min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Simulated Storefront Checkout
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              {step === 5 ? 'Order Confirmed' : 'Complete Your Order'}
            </h1>
          </div>
          {step < 5 && (
            <button
              type="button"
              onClick={navigateCart}
              className="text-xs font-medium text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
            >
              Return to Bag
            </button>
          )}
        </div>

        {/* Stepper Indicator */}
        <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(
            [
              { n: 1, label: '01. Shipping' },
              { n: 2, label: '02. Delivery' },
              { n: 3, label: '03. Payment' },
              { n: 4, label: '04. Review' },
              { n: 5, label: '05. Confirmed' },
            ] as Array<{ n: CheckoutStep; label: string }>
          ).map((item) => {
            const done = step > item.n;
            const current = step === item.n;
            return (
              <li
                key={item.n}
                className={`border-t-2 pt-2.5 text-xs font-medium ${
                  current
                    ? 'border-[var(--accent)] text-[var(--text-primary)]'
                    : done
                      ? 'border-[var(--accent-ink)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {item.label}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step 5: Confirmation View */}
      {step === 5 && confirmedOrder ? (
        <div className="mx-auto mt-10 max-w-3xl rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Check size={20} aria-hidden="true" />
          </div>
          <p className="font-mono-code mt-4 text-xs text-[var(--text-muted)]">
            Order #{confirmedOrder.id} · Placed {confirmedOrder.placedAt}
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium text-[var(--text-primary)]">
            Thank you, {confirmedOrder.shippingAddress.fullName}.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Your demonstration order has been saved to your account history. No real payment was charged and no physical parcel is dispatched.
          </p>

          <div className="mt-8 grid gap-6 border-y border-[var(--border-subtle)] py-6 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Shipping To</p>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                {confirmedOrder.shippingAddress.fullName}
                <br />
                {confirmedOrder.shippingAddress.street}
                <br />
                {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.postalCode}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Delivery Method</p>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                {confirmedOrder.deliveryMethod}
                <br />
                Est. arrival {confirmedOrder.estimatedDelivery}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Payment Method</p>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                {confirmedOrder.paymentMethod}
                <br />
                <span className="tabular-price font-semibold text-[var(--text-primary)]">
                  Total: {formatMoney(confirmedOrder.total)}
                </span>
              </p>
            </div>
          </div>

          <ul className="mt-6 divide-y divide-[var(--border-subtle)]">
            {confirmedOrder.items.map((item) => (
              <li
                key={`${item.productId}-${item.variantLabel}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    {item.name} x {item.quantity}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{item.variantLabel}</p>
                </div>
                <span className="tabular-price font-semibold text-[var(--text-primary)]">
                  {formatMoney(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigateAccount('tracking', confirmedOrder.id)}
              className="min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Track This Order
            </button>
            <button
              type="button"
              onClick={() => navigateCatalog()}
              className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-6 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
          {/* Active Step Form Column */}
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  1. Shipping Information
                </h2>

                {addresses.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      Saved Addresses
                    </p>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      {addresses.map((addr) => {
                        const selected = selectedAddressId === addr.id;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => handleSelectSavedAddress(addr)}
                            className={`rounded-md border p-3.5 text-left transition-colors ${
                              selected
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <p className="text-xs font-semibold text-[var(--text-primary)]">
                              {addr.label}
                            </p>
                            <p className="mt-1 text-xs text-[var(--text-secondary)]">
                              {addr.street}, {addr.city}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="ship-name"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      Full Name
                    </label>
                    <input
                      id="ship-name"
                      type="text"
                      value={formAddress.fullName}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, fullName: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-[var(--danger)]">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ship-phone"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      Phone Number
                    </label>
                    <input
                      id="ship-phone"
                      type="tel"
                      value={formAddress.phone}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, phone: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[var(--danger)]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ship-country"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      Country
                    </label>
                    <input
                      id="ship-country"
                      type="text"
                      value={formAddress.country}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, country: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="ship-street"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      Street Address & Apartment
                    </label>
                    <input
                      id="ship-street"
                      type="text"
                      value={formAddress.street}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, street: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                    {errors.street && (
                      <p className="mt-1 text-xs text-[var(--danger)]">{errors.street}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ship-city"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      City
                    </label>
                    <input
                      id="ship-city"
                      type="text"
                      value={formAddress.city}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, city: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-[var(--danger)]">{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ship-postal"
                      className="block text-xs font-medium text-[var(--text-primary)]"
                    >
                      Postal Code
                    </label>
                    <input
                      id="ship-postal"
                      type="text"
                      value={formAddress.postalCode}
                      onChange={(e) => {
                        setSelectedAddressId('custom');
                        setFormAddress({ ...formAddress, postalCode: e.target.value });
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                    />
                    {errors.postalCode && (
                      <p className="mt-1 text-xs text-[var(--danger)]">{errors.postalCode}</p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateShipping()) setStep(2);
                    }}
                    className="min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Continue to Delivery Method
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Delivery Method */}
            {step === 2 && (
              <div>
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  2. Delivery Method
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Standard courier is complimentary on orders of $300 or more.
                </p>

                <div className="mt-6 space-y-3">
                  {DELIVERY_OPTIONS.map((option) => {
                    const active = deliveryId === option.id;
                    const priceDisplay =
                      promoCode.trim().toUpperCase() === 'FREESHIP' ||
                      (option.id === 'standard' && cartSubtotal >= 300) ||
                      option.cost === 0
                        ? 'Complimentary'
                        : formatMoney(option.cost);

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setDeliveryId(option.id)}
                        className={`flex w-full items-center justify-between gap-4 rounded-md border p-4 text-left transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {option.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {option.eta}
                          </p>
                        </div>
                        <span className="tabular-price text-sm font-semibold text-[var(--text-primary)]">
                          {priceDisplay}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Back to Shipping
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment Method */}
            {step === 3 && (
              <div>
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  3. Payment Method
                </h2>
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  Demo storefront environment: simulated payment verification only; do not enter real card credentials.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      { id: 'card', label: 'Demo Card' },
                      { id: 'bank', label: 'Bank Transfer' },
                      { id: 'cod', label: 'Cash on Delivery' },
                    ] as Array<{ id: 'card' | 'bank' | 'cod'; label: string }>
                  ).map((method) => {
                    const active = paymentChoice === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setPaymentChoice(method.id);
                          setErrors({});
                        }}
                        className={`min-h-[46px] rounded-md border px-4 text-sm font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>

                {paymentChoice === 'card' && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="pay-holder"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Name on Card
                      </label>
                      <input
                        id="pay-holder"
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                      />
                      {errors.cardHolder && (
                        <p className="mt-1 text-xs text-[var(--danger)]">{errors.cardHolder}</p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="pay-number"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Demo Card Number
                      </label>
                      <input
                        id="pay-number"
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="font-mono-code mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                      />
                      {errors.cardNumber && (
                        <p className="mt-1 text-xs text-[var(--danger)]">{errors.cardNumber}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="pay-exp"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="pay-exp"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="font-mono-code mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                      />
                      {errors.cardExpiry && (
                        <p className="mt-1 text-xs text-[var(--danger)]">{errors.cardExpiry}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="pay-cvc"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Security Code
                      </label>
                      <input
                        id="pay-cvc"
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="font-mono-code mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                      />
                      {errors.cardCvc && (
                        <p className="mt-1 text-xs text-[var(--danger)]">{errors.cardCvc}</p>
                      )}
                    </div>
                  </div>
                )}

                {paymentChoice === 'bank' && (
                  <div className="mt-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--text-secondary)]">
                    A simulated virtual account reference will be generated on the confirmation receipt. Saved preference:{' '}
                    <span className="font-medium text-[var(--text-primary)]">
                      {payments.find((p) => p.type === 'bank')?.label ?? 'Virtual Bank Transfer'}
                    </span>
                    .
                  </div>
                )}

                {paymentChoice === 'cod' && (
                  <div className="mt-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--text-secondary)]">
                    Pay <span className="tabular-price font-semibold text-[var(--text-primary)]">{formatMoney(computedTotal)}</span> directly to the courier upon delivery. Recipient contact ({formAddress.phone}) will be used for arrival confirmation.
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Back to Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validatePayment()) setStep(4);
                    }}
                    className="min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Order Review */}
            {step === 4 && (
              <div>
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  4. Order Review
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Verify your delivery details and selected objects before confirming.
                </p>

                <div className="mt-6 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                  <div className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)]">Shipping To</p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {formAddress.fullName} · {formAddress.phone}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        {formAddress.street}, {formAddress.city}, {formAddress.postalCode}, {formAddress.country}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)]">Delivery</p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {selectedDelivery.name} ({selectedDelivery.eta})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)]">Payment</p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {paymentChoice === 'card'
                          ? `Demo Card ending in ${cardNumber.replace(/\s+/g, '').slice(-4)}`
                          : paymentChoice === 'bank'
                            ? 'Virtual Bank Transfer (Demo)'
                            : 'Cash on Delivery (Demo)'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                    >
                      Edit
                    </button>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Back to Payment
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    className="min-h-[48px] rounded-md bg-[var(--accent)] px-7 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Place Demo Order · {formatMoney(computedTotal)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Persistent Order Summary Column */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                Bag Summary ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <ul className="mt-4 max-h-72 divide-y divide-[var(--border-subtle)] overflow-y-auto pr-1">
                {cart.map((item) => {
                  const product = getProductById(item.productId);
                  if (!product) return null;
                  const variant =
                    product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
                  const unitPrice = getVariantUnitPrice(product, variant.id);
                  return (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center gap-3 py-3 first:pt-0"
                    >
                      <div className="w-16 shrink-0 overflow-hidden rounded-sm">
                        <ProductVisual
                          src={product.image}
                          illustrationKey={product.illustrationKey}
                          alt={product.name}
                          aspectClass="aspect-[4/3]"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {product.name}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {variant.sizeOrEdition} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="tabular-price shrink-0 text-sm font-semibold text-[var(--text-primary)]">
                        {formatMoney(unitPrice * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-sm">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-price text-[var(--text-primary)]">
                    {formatMoney(cartSubtotal)}
                  </dd>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-[var(--accent-ink)]">
                    <dt>Discount ({promoCode})</dt>
                    <dd className="tabular-price">-{formatMoney(cartDiscount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>{selectedDelivery.name}</dt>
                  <dd className="tabular-price text-[var(--text-primary)]">
                    {computedShipping === 0 ? 'Complimentary' : formatMoney(computedShipping)}
                  </dd>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>Estimated Tax (8%)</dt>
                  <dd className="tabular-price text-[var(--text-primary)]">
                    {formatMoney(cartTax)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-semibold text-[var(--text-primary)]">
                  <dt>Total</dt>
                  <dd className="tabular-price">{formatMoney(computedTotal)}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
