import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { withAdminGuard } from './components/withAdminGuard';
import { useAdminGuard } from './hooks/useAdminGuard';
import { Product, Category, CartItem, Order, User } from './types';
import { Sparkles, SlidersHorizontal, ArrowUpDown, Store, ShieldAlert, X } from 'lucide-react';

const GuardedAdminDashboard = withAdminGuard(AdminDashboard);

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'default' | 'price-asc' | 'price-desc' | 'rating'>('default');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [activeTab, setActiveTab] = useState<'store' | 'dashboard'>('store');

  // Enforce Role-Based Access Control using custom hook 'useAdminGuard'
  const { warningMessage, clearWarning } = useAdminGuard({
    user,
    activeTab,
    setActiveTab,
    fallbackTab: 'store'
  });

  // Load Initial Data
  const fetchProducts = async () => {
    try {
      let url = '/api/products';
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      if (sortOption !== 'default') params.append('sort', sortOption);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch (err) {
      console.error('Failed to load current user', err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery, sortOption]);

  // Cart operations
  const handleAddToCart = (product: Product, options?: Record<string, string>) => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += 1;
        return updated;
      }
      return [...prev, { product, quantity: 1, selectedOptions: options }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(index);
      return;
    }
    setCartItems(prev => {
      const updated = [...prev];
      updated[index].quantity = newQty;
      return updated;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleCheckStockApi = async (sallaId: number) => {
    const res = await fetch('/api/stock-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sallaProductId: sallaId, quantity: 1 })
    });
    return res.json();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-stone-100 flex flex-col">
      
      {/* Navigation */}
      <Navbar
        user={user}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* RBAC Admin Guard Access Denied Banner */}
        {warningMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-300 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-sm animate-fade-in">
            <div className="flex items-center space-x-2.5">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <span className="font-medium">{warningMessage}</span>
            </div>
            <button
              onClick={clearWarning}
              className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 transition-colors"
              title="Dismiss warning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'store' ? (
          <div className="space-y-8">
            
            {/* Hero / Promo Banner */}
            <div className="relative rounded-3xl bg-linear-to-r from-stone-900 via-stone-800 to-amber-950 text-white p-8 sm:p-12 overflow-hidden shadow-xl border border-stone-800">
              <div className="relative z-10 max-w-xl space-y-3">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Salla Merchant Storefront</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Premium Electronics & Fashion Essentials
                </h1>
                <p className="text-stone-300 text-sm leading-relaxed">
                  Explore flagship devices, computers, and footwear with instant live stock checking and Salla backend sync.
                </p>
              </div>

              {/* Decorative accent */}
              <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            {/* Filter & Sorting Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs">
              
              <div className="flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-500" />
                <span className="font-bold text-sm text-stone-900 dark:text-stone-100">
                  {selectedCategory ? `${selectedCategory.toUpperCase()} Catalog` : 'All Featured Products'}
                </span>
                <span className="text-xs text-stone-400 font-normal">({products.length} items)</span>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <div className="flex items-center space-x-1 text-xs text-stone-500 font-medium">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Sort by:</span>
                </div>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="bg-stone-100 dark:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-600 focus:outline-none focus:border-amber-500"
                >
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>

            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-stone-200 dark:bg-stone-800 h-80 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-3">
                <Store className="w-12 h-12 text-stone-400 mx-auto" />
                <h3 className="font-bold text-base text-stone-900 dark:text-stone-100">No products found</h3>
                <p className="text-xs text-stone-500">Try adjusting your search or category filter.</p>
                <button
                  onClick={() => { setSelectedCategory(null); setSearchQuery(''); }}
                  className="px-4 py-2 bg-amber-500 text-stone-950 font-semibold text-xs rounded-lg hover:bg-amber-600 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelectProduct={setSelectedProduct}
                    onAddToCart={handleAddToCart}
                    onCheckStock={handleCheckStockApi}
                  />
                ))}
              </div>
            )}

          </div>
        ) : (
          /* Merchant / Admin Dashboard wrapped with higher-order component 'withAdminGuard' */
          <GuardedAdminDashboard
            user={user}
            onRedirectToStore={() => setActiveTab('store')}
            products={products}
            onRefreshProducts={fetchProducts}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 py-6 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs">M</div>
            <span className="font-bold text-stone-800 dark:text-stone-200">Miral Store</span>
            <span>• Powered by Salla Client API</span>
          </div>
          <div>
            <span>© 2026 Miral Store. All Rights Reserved.</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        user={user}
        onOrderCreated={(order) => { setConfirmedOrder(order); fetchProducts(); }}
      />

      <OrderConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(u) => setUser(u)}
      />

    </div>
  );
}
