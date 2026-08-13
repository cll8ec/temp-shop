import React from 'react';
import { CheckCircle2, ExternalLink, Package, Calendar, MapPin, Receipt, X } from 'lucide-react';
import { Order } from '../types';

interface OrderConfirmationModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  onClose
}) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-6 relative animate-scale-up">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
            Salla Order Confirmed!
          </h2>
          <p className="text-xs text-stone-500">
            Thank you for shopping with Miral Store. Your order has been placed.
          </p>
        </div>

        {/* Order Details Grid */}
        <div className="bg-stone-50 dark:bg-stone-800/60 rounded-xl p-4 border border-stone-200 dark:border-stone-700/50 space-y-3 text-xs">
          <div className="flex justify-between items-center pb-2 border-b border-stone-200 dark:border-stone-700">
            <span className="text-stone-500 font-medium">Salla Order Ref:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">
              {order.salla_order_id}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-stone-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Date:
            </span>
            <span className="text-stone-800 dark:text-stone-200 font-medium">
              {new Date(order.created_at).toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-stone-500 flex items-center gap-1">
              <Package className="w-3.5 h-3.5" /> Items Count:
            </span>
            <span className="text-stone-800 dark:text-stone-200 font-medium">
              {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
            </span>
          </div>

          <div className="flex justify-between items-start">
            <span className="text-stone-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" /> Shipping to:
            </span>
            <span className="text-stone-800 dark:text-stone-200 font-medium text-right max-w-[200px]">
              {order.shipping_address}
            </span>
          </div>
        </div>

        {/* Ordered Items Summary */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
            <Receipt className="w-3.5 h-3.5" /> Receipt Summary
          </h4>
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs text-stone-700 dark:text-stone-300">
                <span className="truncate max-w-[220px]">
                  {item.quantity}x {item.productName}
                </span>
                <span className="font-medium">{(item.price * item.quantity).toLocaleString()} SAR</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-stone-200 dark:border-stone-800 text-sm font-bold text-stone-900 dark:text-stone-100">
            <span>Total Paid</span>
            <span className="text-amber-600 dark:text-amber-400">{order.total_amount.toLocaleString()} SAR</span>
          </div>
        </div>

        {/* External Link & Action */}
        <div className="space-y-2 pt-2">
          {order.payment_url && (
            <a
              href={order.payment_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
            >
              <span>Pay via Salla Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-semibold text-xs rounded-xl transition-colors"
          >
            Done & Return to Store
          </button>
        </div>

      </div>
    </div>
  );
};
