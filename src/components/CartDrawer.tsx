import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem, Order, User } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  user: User | null;
  onOrderCreated: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  user,
  onOrderCreated
}) => {
  if (!isOpen) return null;

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout'>('cart');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [shippingAddress, setShippingAddress] = useState('King Fahd Road, District 4, Riyadh, Saudi Arabia');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal > 0 ? 25 : 0;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !shippingAddress) {
      setErrorMsg('Please fill in all customer & shipping details.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formattedItems = cartItems.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      }));

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          items: formattedItems
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create Salla order');
      }

      const orderData: Order = await res.json();
      onClearCart();
      onClose();
      onOrderCreated(orderData);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col justify-between">
          
          {/* Cart Header */}
          <div className="p-4 sm:p-6 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {checkoutStep === 'cart' ? 'Your Shopping Cart' : 'Salla Checkout'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items or Checkout Form */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {checkoutStep === 'cart' ? (
              cartItems.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-stone-300 dark:text-stone-700 mx-auto" />
                  <p className="text-stone-500 text-sm">Your cart is currently empty.</p>
                  <button
                    onClick={onClose}
                    className="mt-2 px-4 py-2 bg-amber-500 text-stone-950 font-semibold text-xs rounded-lg hover:bg-amber-600 transition-colors"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-3 bg-stone-50 dark:bg-stone-800/60 rounded-xl border border-stone-200 dark:border-stone-700/50"
                    >
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg bg-stone-200"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-xs text-stone-900 dark:text-stone-100 truncate">
                          {item.product.name}
                        </h4>
                        
                        {item.selectedOptions && Object.keys(item.selectedOptions).length > 0 && (
                          <p className="text-[11px] text-stone-500 truncate">
                            {Object.entries(item.selectedOptions).map(([k, v]) => `${k}: ${v}`).join(', ')}
                          </p>
                        )}

                        <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                          {item.product.price.toLocaleString()} SAR
                        </div>

                        <div className="flex items-center space-x-2 mt-2">
                          <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-md bg-white dark:bg-stone-800">
                            <button
                              onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                              className="p-1 text-stone-600 dark:text-stone-400 hover:text-stone-900"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-stone-900 dark:text-stone-100">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                              className="p-1 text-stone-600 dark:text-stone-400 hover:text-stone-900"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(index)}
                            className="p-1 text-stone-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              /* Checkout Step */
              <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 text-sm bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-sm bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase mb-1">
                    Delivery Address (KSA)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="District, City, Country"
                    className="w-full px-3 py-2 text-sm bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl space-y-1 text-xs text-amber-900 dark:text-amber-200">
                  <div className="font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-amber-500" /> Salla Gateway Integration
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Order will be registered directly in Salla Merchant System with automatic inventory deduction.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutStep('cart')}
                  className="w-full py-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:underline"
                >
                  ← Back to Cart
                </button>
              </form>
            )}

          </div>

          {/* Footer Totals */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal</span>
                  <span>{subtotal.toLocaleString()} SAR</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Standard Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : `${shippingFee} SAR`}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-stone-900 dark:text-stone-100 pt-1 border-t border-stone-200 dark:border-stone-800">
                  <span>Total Amount</span>
                  <span className="text-amber-600 dark:text-amber-400">{total.toLocaleString()} SAR</span>
                </div>
              </div>

              {checkoutStep === 'cart' ? (
                <button
                  id="proceed-checkout-btn"
                  onClick={() => setCheckoutStep('checkout')}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-sm rounded-xl flex items-center justify-center space-x-2 transition-colors shadow-md"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="confirm-salla-order-btn"
                  form="checkout-form"
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl flex items-center justify-center space-x-2 transition-colors shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Creating Salla Order...' : 'Confirm & Generate Salla Order'}
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
