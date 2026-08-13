import React from 'react';
import { ShoppingBag, Search, User as UserIcon, LogOut, LayoutDashboard, Store, Filter } from 'lucide-react';
import { User, Category } from '../types';

interface NavbarProps {
  user: User | null;
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (categorySlug: string | null) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  activeTab: 'store' | 'dashboard';
  setActiveTab: (tab: 'store' | 'dashboard') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenAuth,
  onLogout,
  activeTab,
  setActiveTab
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setActiveTab('store'); onSelectCategory(null); }}>
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xl shadow-sm">
              M
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 block leading-tight">
                Miral Store
              </span>
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium tracking-wide">
                Salla Storefront
              </span>
            </div>
          </div>

          {/* Search Bar (Store view) */}
          {activeTab === 'store' && (
            <div className="flex-1 max-w-md hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search products by name or tag..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-stone-100 dark:bg-stone-800 border border-transparent rounded-lg focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>
          )}

          {/* Navigation Items */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            <button
              id="nav-store-btn"
              onClick={() => setActiveTab('store')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'store'
                  ? 'bg-stone-100 dark:bg-stone-800 text-amber-600 dark:text-amber-400'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">Storefront</span>
            </button>

            <button
              id="nav-dashboard-btn"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-stone-100 dark:bg-stone-800 text-amber-600 dark:text-amber-400'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            {/* Cart Button */}
            <button
              id="open-cart-btn"
              onClick={onOpenCart}
              className="relative p-2 text-stone-700 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-stone-950 font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Auth */}
            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-stone-200 dark:border-stone-800">
                <div className="text-right hidden sm:block">
                  <div className="flex items-center justify-end space-x-1">
                    <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 leading-none">
                      {user.name}
                    </span>
                    {user.is_admin || user.role === 'admin' ? (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        👑 Admin
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300">
                        👤 Customer
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500 truncate max-w-[120px] mt-0.5">
                    {user.email}
                  </p>
                </div>
                <button
                  id="user-logout-btn"
                  onClick={onLogout}
                  className="p-2 text-stone-500 hover:text-red-500 rounded-lg transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="open-auth-btn"
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-stone-950 text-sm font-semibold rounded-lg transition-colors shadow-sm"
              >
                <UserIcon className="w-4 h-4" />
                <span>Log in</span>
              </button>
            )}

          </div>
        </div>

        {/* Category Pills Bar (Storefront view) */}
        {activeTab === 'store' && (
          <div className="flex items-center space-x-2 py-2 overflow-x-auto no-scrollbar border-t border-stone-100 dark:border-stone-800">
            <button
              onClick={() => onSelectCategory(null)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === null
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
