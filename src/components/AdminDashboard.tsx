import React, { useState, useEffect } from 'react';
import { Package, ShoppingBag, TrendingUp, AlertTriangle, RefreshCw, CheckCircle, Clock } from 'lucide-react';
import { Product, Order } from '../types';

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  onRefreshProducts
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
  const lowStockProducts = products.filter(p => p.stock <= 10);
  const totalStockCount = products.reduce((sum, p) => sum + p.stock, 0);

  return (
    <div className="space-y-6">
      
      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-stone-800 p-5 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Sales Revenue</p>
            <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              {totalRevenue.toLocaleString()} <span className="text-xs font-normal text-amber-500">SAR</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-stone-800 p-5 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Salla Orders</p>
            <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              {orders.length} <span className="text-xs text-stone-400 font-normal">orders</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-stone-800 p-5 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Active Inventory</p>
            <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              {totalStockCount} <span className="text-xs text-stone-400 font-normal">units</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-stone-800 p-5 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Low Stock Alerts</p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {lowStockProducts.length} <span className="text-xs text-stone-400 font-normal">items</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Orders List */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-700">
            <div>
              <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">
                Recent Salla Store Orders
              </h3>
              <p className="text-xs text-stone-500">Live order management and customer fulfillment</p>
            </div>
            <button
              onClick={fetchOrders}
              className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 bg-stone-100 dark:bg-stone-700 rounded-lg transition-colors"
              title="Refresh Orders"
            >
              <RefreshCw className={`w-4 h-4 ${loadingOrders ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-stone-400 font-semibold border-b border-stone-100 dark:border-stone-700">
                <tr>
                  <th className="py-2.5 px-3">SALLA REF</th>
                  <th className="py-2.5 px-3">CUSTOMER</th>
                  <th className="py-2.5 px-3">DATE</th>
                  <th className="py-2.5 px-3">TOTAL</th>
                  <th className="py-2.5 px-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-700/50 text-stone-700 dark:text-stone-300">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-400">
                      No orders placed yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-stone-50 dark:hover:bg-stone-700/30">
                      <td className="py-3 px-3 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {ord.salla_order_id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-stone-900 dark:text-stone-100">{ord.customer_name}</div>
                        <div className="text-[11px] text-stone-400">{ord.customer_email}</div>
                      </td>
                      <td className="py-3 px-3 text-stone-500 whitespace-nowrap">
                        {new Date(ord.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                        {ord.total_amount.toLocaleString()} SAR
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          ord.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock & Catalog Status */}
        <div className="bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 p-5 shadow-xs space-y-4">
          <div className="pb-3 border-b border-stone-200 dark:border-stone-700">
            <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">
              Product Stock Levels
            </h3>
            <p className="text-xs text-stone-500">Real-time inventory levels</p>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {products.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-2.5 bg-stone-50 dark:bg-stone-700/30 rounded-xl">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <img src={p.image_url} alt="" className="w-9 h-9 object-cover rounded-lg bg-stone-200 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">{p.name}</p>
                    <p className="text-[10px] text-stone-400">Salla ID: #{p.salla_id}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    p.stock > 10
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : p.stock > 0
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    {p.stock} in stock
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
