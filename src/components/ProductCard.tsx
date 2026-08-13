import React, { useState } from 'react';
import { Star, ShoppingCart, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onCheckStock: (sallaId: number) => Promise<{ available: boolean; current_stock: number }>;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToCart,
  onCheckStock
}) => {
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockStatus, setStockStatus] = useState<{ available: boolean; count: number } | null>(null);

  const handleQuickStockCheck = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setCheckingStock(true);
    try {
      const res = await onCheckStock(product.salla_id);
      setStockStatus({ available: res.available, count: res.current_stock });
    } catch {
      setStockStatus(null);
    } finally {
      setCheckingStock(false);
    }
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelectProduct(product)}
      className="group bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700/60 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Product Image & Badges */}
      <div className="relative aspect-4/3 w-full bg-stone-100 dark:bg-stone-900 overflow-hidden">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase bg-stone-900/80 text-white dark:bg-stone-100/90 dark:text-stone-900 backdrop-blur-sm rounded-md shadow-xs">
            {product.category_slug}
          </span>
          {product.stock <= 10 && product.stock > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-500 text-stone-950 rounded-md shadow-xs">
              Low Stock: {product.stock}
            </span>
          )}
        </div>

        {/* Quick View overlay */}
        <div className="absolute inset-0 bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onSelectProduct(product); }}
            className="p-2.5 bg-white text-stone-900 rounded-full shadow-lg hover:bg-amber-500 hover:text-stone-950 transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
            <span>Salla ID: #{product.salla_id}</span>
            {product.rating && (
              <span className="flex items-center text-amber-500 font-medium">
                <Star className="w-3.5 h-3.5 fill-current mr-1" />
                {product.rating} ({product.reviews_count})
              </span>
            )}
          </div>

          <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-base line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-1 mb-3">
            {product.description}
          </p>
        </div>

        <div>
          {/* Stock Check Indicator */}
          {stockStatus && (
            <div className={`mb-2 px-2.5 py-1 text-xs rounded-lg flex items-center gap-1.5 ${
              stockStatus.available
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}>
              {stockStatus.available ? <CheckCircle className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
              <span>{stockStatus.available ? `In Stock (${stockStatus.count} available)` : 'Out of Stock'}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-700/50">
            <div>
              <span className="text-xs text-stone-400 block font-medium uppercase">Price</span>
              <span className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {product.price.toLocaleString()} <span className="text-xs font-normal text-amber-600 dark:text-amber-400">{product.currency}</span>
              </span>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={handleQuickStockCheck}
                disabled={checkingStock}
                className="p-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 bg-stone-100 dark:bg-stone-700 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-600 transition-colors"
                title="Real-time Salla Stock Check"
              >
                {checkingStock ? '...' : 'Check Stock'}
              </button>

              <button
                id={`add-to-cart-${product.id}`}
                type="button"
                onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                disabled={product.stock <= 0}
                className="px-3 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-semibold text-xs rounded-lg flex items-center space-x-1 transition-colors shadow-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
