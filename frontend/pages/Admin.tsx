import React, { useState } from 'react';
import { Plus, X, ChevronDown, ChevronUp, Download, Upload, Ban, CheckCircle, MessageSquare, Send, Save, Award, Globe, Database } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppStore } from '../store.tsx';
import { calculateProductCost, calculateShippingCost, formatMoney } from '../utils.ts';
import { OrderStatus, Role, ProductVariant, AppSettings, Order } from '../types.ts';
import { PRODUCT_CATEGORIES } from '../constants.ts';

const AdminOrderNote: React.FC<{ order: Order, onSave: (id: string, note: string) => void }> = ({ order, onSave }) => {
  const [note, setNote] = useState(order.adminNotes || '');
  return (
    <div className="mt-4">
      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Admin Notes (Internal & Client Visible)</label>
      <div className="flex items-start gap-2">
        <textarea 
          className="flex-1 text-sm border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white p-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
          rows={2}
          placeholder="Add notes here..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button 
          onClick={() => onSave(order.id, note)}
          className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
          title="Save Note"
        >
          <Save size={16} />
        </button>
      </div>
    </div>
  );
};

export const Admin: React.FC = () => {
  const { 
    currentUser,
    users, products, orders, parcels, settings, promoCodes, tickets, activityLogs,
    addUser, addProduct, importProducts, toggleUserBan,
    updateOrderStatus, updateOrderWeight, updateOrderNotes,
    createParcel, assignOrderToParcel, updateSettings,
    addPromoCode, removePromoCode, addTicketMessage, closeTicket, markTicketAsRead,
    addNewsArticle, seedDatabase
  } = useAppStore();
  
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'products' | 'add-product' | 'in-stock' | 'add-in-stock' | 'parcels' | 'users' | 'settings' | 'tickets' | 'logs' | 'news'>('analytics');

  // Search states
  const [productSearch, setProductSearch] = useState('');
  const [inStockSearch, setInStockSearch] = useState('');
  
  // Expand states
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState('');

  // Form states
  const [newProduct, setNewProduct] = useState({ 
    name: '', price_usd: '', category: '', image: '', link_sursa: '', 
    sizesStr: '',
    variants: [] as ProductVariant[] 
  });
  const [newParcel, setNewParcel] = useState({ awb: '', greutate_totala: '', cost_transport_total_ron: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'client' as Role });
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  
  // Promo code form
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoDiscount, setNewPromoDiscount] = useState('');

  // News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImage, setNewsImage] = useState('');

  // Analytics Calculations
  let totalIncome = 0;
  let totalProfit = 0;
  
  // Prepare chart data (group by date)
  const chartDataMap: Record<string, { date: string, income: number, profit: number }> = {};

  orders.forEach(order => {
    if (order.status !== 'returned') {
      const dateStr = new Date(order.created_at).toLocaleDateString();
      if (!chartDataMap[dateStr]) {
        chartDataMap[dateStr] = { date: dateStr, income: 0, profit: 0 };
      }

      const product = products.find(p => p.id === order.product_id);
      if (product) {
        const variantPrice = product.variants.find(v => v.name === order.variant)?.price_usd || product.price_usd;
        const pCost = calculateProductCost(variantPrice, settings);
        totalIncome += pCost.total;
        totalProfit += pCost.adminCom;
        chartDataMap[dateStr].income += pCost.total;
        chartDataMap[dateStr].profit += pCost.adminCom;
      }

      if (order.parcel_id && order.greutate_produs) {
        const parcel = parcels.find(p => p.id === order.parcel_id);
        if (parcel) {
          const sCost = calculateShippingCost(order.greutate_produs, parcel.greutate_totala, parcel.cost_transport_total_ron, settings);
          totalIncome += sCost.total;
          totalProfit += sCost.adminCom;
          chartDataMap[dateStr].income += sCost.total;
          chartDataMap[dateStr].profit += sCost.adminCom;
        }
      }
    }
  });

  const chartData = Object.values(chartDataMap).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleAddVariant = () => {
    setNewProduct({ ...newProduct, variants: [...newProduct.variants, { name: '', image: '' }] });
  };

  const handleRemoveVariant = (index: number) => {
    const updated = newProduct.variants.filter((_, i) => i !== index);
    setNewProduct({ ...newProduct, variants: updated });
  };

  const handleVariantChange = (index: number, field: keyof ProductVariant, value: any) => {
    const updated = [...newProduct.variants];
    updated[index] = { ...updated[index], [field]: value };
    setNewProduct({ ...newProduct, variants: updated });
  };

  const handleAddProduct = (e: React.FormEvent, inStock: boolean) => {
    e.preventDefault();
    
    const validVariants = newProduct.variants.filter(v => v.name.trim() !== '');
    
    let sizes: string[] = [];
    if (newProduct.sizesStr.trim()) {
      sizes = newProduct.sizesStr.split(',').map(s => s.trim()).filter(s => s);
    }

    addProduct({
      name: newProduct.name,
      price_usd: parseFloat(newProduct.price_usd),
      category: newProduct.category,
      image: newProduct.image || `https://picsum.photos/400/400?random=${Math.random()}`,
      link_sursa: newProduct.link_sursa,
      inStock,
      variants: validVariants,
      sizes,
      badge: 'NONE'
    });
    setNewProduct({ name: '', price_usd: '', category: '', image: '', link_sursa: '', sizesStr: '', variants: [] });
  };

  const handleCreateParcel = (e: React.FormEvent) => {
    e.preventDefault();
    createParcel({
      awb: newParcel.awb,
      greutate_totala: parseFloat(newParcel.greutate_totala),
      cost_transport_total_ron: parseFloat(newParcel.cost_transport_total_ron)
    });
    setNewParcel({ awb: '', greutate_totala: '', cost_transport_total_ron: '' });
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    addUser({
      name: newUser.name,
      email: newUser.email,
      password: newUser.password,
      role: newUser.role
    });
    setNewUser({ name: '', email: '', password: '', role: 'client' });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(localSettings);
  };

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPromoCode && newPromoDiscount) {
      addPromoCode(newPromoCode, parseFloat(newPromoDiscount));
      setNewPromoCode('');
      setNewPromoDiscount('');
    }
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsTitle && newsContent) {
      addNewsArticle(newsTitle, newsContent, newsImage);
      setNewsTitle('');
      setNewsContent('');
      setNewsImage('');
    }
  };

  const handleReplyTicket = (e: React.FormEvent, ticketId: string) => {
    e.preventDefault();
    if (replyMessage) {
      addTicketMessage(ticketId, replyMessage, true);
      setReplyMessage('');
    }
  };

  const handleExpandTicket = (ticketId: string) => {
    if (expandedTicket === ticketId) {
      setExpandedTicket(null);
    } else {
      setExpandedTicket(ticketId);
      markTicketAsRead(ticketId, true);
    }
  };

  const exportOrdersCSV = () => {
    const headers = ['Order ID', 'Date', 'User Email', 'Product Name', 'Variant', 'Size', 'Status', 'Product Total (RON)', 'Admin Notes'];
    const rows = orders.map(o => {
      const u = users.find(u => u.uid === o.user_id);
      const p = products.find(p => p.id === o.product_id);
      return [
        o.id,
        new Date(o.created_at).toLocaleDateString(),
        u?.email || 'Unknown',
        `"${p?.name || 'Deleted'}"`,
        o.variant,
        o.size,
        o.status,
        o.calc_product_total_ron || 0,
        `"${o.adminNotes || ''}"`
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      const lines = text.split('\n').filter(l => l.trim());
      // Skip header
      const newProds = lines.slice(1).map(line => {
        const [name, price_usd, category, image, link_sursa] = line.split(',');
        return {
          name: name?.replace(/"/g, '').trim() || 'Imported Product',
          price_usd: parseFloat(price_usd) || 0,
          category: category?.trim() || 'Accessories',
          image: image?.trim() || `https://picsum.photos/400/400?random=${Math.random()}`,
          link_sursa: link_sursa?.trim() || '',
          inStock: false,
          variants: [],
          sizes: [],
          badge: 'NONE' as ProductBadge
        };
      });
      if (newProds.length > 0) {
        importProducts(newProds);
      }
    };
    reader.readAsText(file);
  };

  const getProductDetails = (productId: string) => products.find(p => p.id === productId);
  const getParcelDetails = (parcelId: string) => parcels.find(p => p.id === parcelId);
  const getUserDetails = (userId: string) => users.find(u => u.uid === userId);

  const renderProductForm = (inStock: boolean) => (
    <form onSubmit={(e) => handleAddProduct(e, inStock)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
        <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Base Price (USD)</label>
          <input required type="number" step="0.01" value={newProduct.price_usd} onChange={e => setNewProduct({...newProduct, price_usd: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
          <select
            required
            className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
          >
            <option value="" disabled>Select a category</option>
            {PRODUCT_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Main Image URL</label>
        <input required type="url" placeholder="https://..." value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Source Link</label>
        <input type="url" value={newProduct.link_sursa} onChange={e => setNewProduct({...newProduct, link_sursa: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
      </div>
      
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Custom Sizes (Optional)</label>
        <input type="text" placeholder="e.g. 42, 42.5, 43 (comma separated)" value={newProduct.sizesStr} onChange={e => setNewProduct({...newProduct, sizesStr: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Leave empty to use default sizes for the category.</p>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Variants</label>
          <button type="button" onClick={handleAddVariant} className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-black dark:text-white px-2 py-1 rounded flex items-center transition-colors">
            <Plus size={14} className="mr-1" /> Add Variant
          </button>
        </div>
        <div className="space-y-2">
          {newProduct.variants.map((variant, index) => (
            <div key={index} className="flex flex-col sm:flex-row items-center gap-2 bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700">
              <input 
                type="text" 
                placeholder="Name (e.g. Black)" 
                required
                value={variant.name} 
                onChange={e => handleVariantChange(index, 'name', e.target.value)} 
                className="block w-full sm:w-1/4 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
              />
              <input 
                type="number" 
                step="0.01"
                placeholder="Price USD (Opt)" 
                value={variant.price_usd || ''} 
                onChange={e => handleVariantChange(index, 'price_usd', e.target.value ? parseFloat(e.target.value) : undefined)} 
                className="block w-full sm:w-1/4 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
              />
              <input 
                type="url" 
                placeholder="Image URL (Opt)" 
                value={variant.image || ''} 
                onChange={e => handleVariantChange(index, 'image', e.target.value)} 
                className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
              />
              <button type="button" onClick={() => handleRemoveVariant(index)} className="text-red-500 hover:text-red-700 p-1 self-end sm:self-auto">
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white mt-4 transition-colors">
        Save Product
      </button>
    </form>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Admin Dashboard</h1>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8 overflow-x-auto">
        <nav className="-mb-px flex space-x-8 min-w-max">
          {(['analytics', 'orders', 'products', 'add-product', 'in-stock', 'add-in-stock', 'parcels', 'users', 'tickets', 'logs', 'news', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${
                activeTab === tab
                  ? 'border-black dark:border-white text-black dark:text-white'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors relative`}
            >
              {tab.replace(/-/g, ' ')}
              {tab === 'tickets' && tickets.some(t => t.hasUnreadAdmin) && <span className="absolute top-2 right-0 w-2 h-2 bg-red-500 rounded-full"></span>}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content: Analytics */}
      {activeTab === 'analytics' && (
        <div>
          <div className="flex justify-end mb-4">
            <button 
              onClick={exportOrdersCSV}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              <Download size={16} />
              Export Orders CSV
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Products</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{products.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Orders</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{orders.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Parcels</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{parcels.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{users.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Income (Excl. Returns)</h3>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">{formatMoney(totalIncome)}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Profit ({(settings.COMISION_ADMIN * 100).toFixed(0)}% Commission)</h3>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">{formatMoney(totalProfit)}</p>
            </div>
          </div>

          {/* Charts */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Income & Profit Over Time</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
                  <YAxis stroke="#6B7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name="Income (RON)" />
                  <Line type="monotone" dataKey="profit" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} name="Profit (RON)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
            <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
              {orders.length === 0 ? (
                <li className="p-6 text-center text-gray-500 dark:text-gray-400">No orders found.</li>
              ) : (
                orders.map((order) => {
                  const product = getProductDetails(order.product_id);
                  const parcel = order.parcel_id ? getParcelDetails(order.parcel_id) : null;
                  const user = getUserDetails(order.user_id);
                  
                  let shippingCost = { baseShipping: 0, adminCom: 0, total: 0 };
                  if (parcel && order.greutate_produs) {
                    shippingCost = calculateShippingCost(order.greutate_produs, parcel.greutate_totala, parcel.cost_transport_total_ron, settings);
                  }

                  const variantImage = product?.variants.find(v => v.name === order.variant)?.image;
                  const displayImage = variantImage || product?.image || 'https://picsum.photos/100';

                  const variantText = order.variant && order.variant !== 'Default' ? `Var: ${order.variant}` : '';
                  const sizeText = order.size && order.size !== 'Default' ? `Size: ${order.size}` : '';
                  const detailsText = [variantText, sizeText].filter(Boolean).join(' | ');

                  return (
                    <li key={order.id} className="p-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-black dark:text-white truncate">
                              Order #{order.id.substring(0, 6).toUpperCase()}
                            </p>
                            <div className="ml-2 flex-shrink-0 flex items-center gap-2">
                              <select
                                value={order.status}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus, order)}
                                className="text-xs rounded-full px-2 py-1 font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                              >
                                <option value="requested">Requested</option>
                                <option value="purchased">Purchased</option>
                                <option value="in_warehouse">In Warehouse</option>
                                <option value="shipped">Shipped</option>
                                <option value="received">Received</option>
                                <option value="returned">Returned</option>
                              </select>
                            </div>
                          </div>
                          <div className="mt-2 sm:flex sm:justify-between">
                            <div className="sm:flex flex-col">
                              <div className="flex items-center gap-3">
                                <img src={displayImage} className="w-10 h-10 rounded object-cover border border-gray-200 dark:border-gray-600" />
                                <div>
                                  <p className="flex items-center text-sm text-gray-900 dark:text-white font-medium">
                                    {product?.name || 'Deleted Product'} 
                                  </p>
                                  {detailsText && <p className="text-xs text-gray-500 dark:text-gray-400 font-normal">{detailsText}</p>}
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Client: {user?.name || 'Unknown'} ({user?.email})</p>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0">
                              <p>Product: <span className="font-medium text-gray-900 dark:text-white">{formatMoney(order.calc_product_total_ron || 0)}</span></p>
                            </div>
                          </div>
                          
                          <AdminOrderNote order={order} onSave={updateOrderNotes} />
                        </div>

                        {/* Admin Actions per Order */}
                        <div className="flex flex-col sm:flex-row gap-2 md:w-1/3 mt-4 md:mt-0">
                          <div className="flex-1">
                            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Weight (kg)</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="e.g. 0.5"
                              className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
                              value={order.greutate_produs || ''}
                              onChange={(e) => updateOrderWeight(order.id, parseFloat(e.target.value))}
                            />
                          </div>
                          <div className="flex-1">
                            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Assign Parcel</label>
                            <select
                              className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
                              value={order.parcel_id || ''}
                              onChange={(e) => assignOrderToParcel(order.id, e.target.value)}
                              disabled={!order.greutate_produs}
                            >
                              <option value="">-- Select --</option>
                              {parcels.map(p => (
                                <option key={p.id} value={p.id}>{p.awb}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                      
                      {/* Financial Summary if assigned to parcel */}
                      {parcel && order.greutate_produs && (
                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end text-sm">
                          <div className="text-right">
                            <p className="text-xs text-gray-500 dark:text-gray-400">Base Shipping: {formatMoney(shippingCost.baseShipping)}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Shipping Fee ({(settings.COMISION_ADMIN * 100).toFixed(0)}%): {formatMoney(shippingCost.adminCom)}</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium mt-1">Total Shipping: {formatMoney(shippingCost.total)}</p>
                            <p className="font-bold text-black dark:text-white mt-2">
                              Final Client Total: {formatMoney((order.calc_product_total_ron || 0) + shippingCost.total)}
                            </p>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Tab Content: Products (List Only) */}
      {activeTab === 'products' && (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-col sm:flex-row justify-between items-center gap-4">
            <input 
              type="text" 
              placeholder="Search products..." 
              value={productSearch}
              onChange={e => setProductSearch(e.target.value)}
              className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm px-3 py-2 border bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <label className="flex items-center justify-center w-full sm:w-auto gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors whitespace-nowrap">
              <Upload size={16} />
              Import CSV
              <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
            </label>
          </div>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {products.filter(p => !p.inStock && p.name.toLowerCase().includes(productSearch.toLowerCase())).length === 0 ? (
              <li className="p-6 text-center text-gray-500 dark:text-gray-400">No proxy products found.</li>
            ) : (
              products.filter(p => !p.inStock && p.name.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                <li key={p.id} className="flex flex-col hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div 
                    className="px-4 py-4 sm:px-6 flex items-center justify-between cursor-pointer"
                    onClick={() => setExpandedProduct(expandedProduct === p.id ? null : p.id)}
                  >
                    <div className="flex items-center">
                      <img src={p.image} alt="" className="h-10 w-10 rounded-md object-cover border border-gray-200 dark:border-gray-600" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">${p.price_usd} | {p.category} | {p.variants.length} variants | {p.sizes.length} custom sizes</p>
                      </div>
                    </div>
                    <div className="text-gray-400 dark:text-gray-500">
                      {expandedProduct === p.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>
                  {expandedProduct === p.id && (
                    <div className="px-4 py-4 sm:px-6 bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">Variants</h4>
                          {p.variants.length === 0 ? <p className="text-sm text-gray-500 dark:text-gray-400">No variants</p> : (
                            <ul className="space-y-2">
                              {p.variants.map((v, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                                  {v.image && <img src={v.image} className="w-6 h-6 rounded object-cover" />}
                                  <span>{v.name}</span>
                                  {v.price_usd && <span className="text-gray-500 dark:text-gray-400">(${v.price_usd})</span>}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">Sizes</h4>
                          {p.sizes.length === 0 ? <p className="text-sm text-gray-500 dark:text-gray-400">Default sizes</p> : (
                            <div className="flex flex-wrap gap-1">
                              {p.sizes.map((s, i) => (
                                <span key={i} className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded text-xs">{s}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {/* Tab Content: Add Product */}
      {activeTab === 'add-product' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Add Proxy Product</h3>
          {renderProductForm(false)}
        </div>
      )}

      {/* Tab Content: In Stock (List Only) */}
      {activeTab === 'in-stock' && (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <input 
              type="text" 
              placeholder="Search in-stock products..." 
              value={inStockSearch}
              onChange={e => setInStockSearch(e.target.value)}
              className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm px-3 py-2 border bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {products.filter(p => p.inStock && p.name.toLowerCase().includes(inStockSearch.toLowerCase())).length === 0 ? (
              <li className="p-6 text-center text-gray-500 dark:text-gray-400">No in-stock products found.</li>
            ) : (
              products.filter(p => p.inStock && p.name.toLowerCase().includes(inStockSearch.toLowerCase())).map(p => (
                <li key={p.id} className="flex flex-col hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div 
                    className="px-4 py-4 sm:px-6 flex items-center justify-between cursor-pointer"
                    onClick={() => setExpandedProduct(expandedProduct === p.id ? null : p.id)}
                  >
                    <div className="flex items-center">
                      <img src={p.image} alt="" className="h-10 w-10 rounded-md object-cover border border-gray-200 dark:border-gray-600" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">${p.price_usd} | {p.category} | {p.variants.length} variants | {p.sizes.length} custom sizes</p>
                      </div>
                    </div>
                    <div className="text-gray-400 dark:text-gray-500">
                      {expandedProduct === p.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>
                  {expandedProduct === p.id && (
                    <div className="px-4 py-4 sm:px-6 bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">Variants</h4>
                          {p.variants.length === 0 ? <p className="text-sm text-gray-500 dark:text-gray-400">No variants</p> : (
                            <ul className="space-y-2">
                              {p.variants.map((v, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                                  {v.image && <img src={v.image} className="w-6 h-6 rounded object-cover" />}
                                  <span>{v.name}</span>
                                  {v.price_usd && <span className="text-gray-500 dark:text-gray-400">(${v.price_usd})</span>}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">Sizes</h4>
                          {p.sizes.length === 0 ? <p className="text-sm text-gray-500 dark:text-gray-400">Default sizes</p> : (
                            <div className="flex flex-wrap gap-1">
                              {p.sizes.map((s, i) => (
                                <span key={i} className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded text-xs">{s}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {/* Tab Content: Add In Stock */}
      {activeTab === 'add-in-stock' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Add In-Stock Product</h3>
          {renderProductForm(true)}
        </div>
      )}

      {/* Tab Content: Parcels */}
      {activeTab === 'parcels' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Create New Parcel</h3>
              <form onSubmit={handleCreateParcel} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">AWB / Tracking</label>
                  <input required type="text" value={newParcel.awb} onChange={e => setNewParcel({...newParcel, awb: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Total Weight (kg)</label>
                  <input required type="number" step="0.01" value={newParcel.greutate_totala} onChange={e => setNewParcel({...newParcel, greutate_totala: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Total Shipping Cost (RON)</label>
                  <input required type="number" step="0.01" value={newParcel.cost_transport_total_ron} onChange={e => setNewParcel({...newParcel, cost_transport_total_ron: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white transition-colors">
                  Save Parcel
                </button>
              </form>
            </div>
          </div>
          <div className="md:col-span-2">
             <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {parcels.length === 0 ? (
                     <li className="p-6 text-center text-gray-500 dark:text-gray-400">No parcels found.</li>
                  ) : (
                    parcels.map(p => (
                      <li key={p.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-black dark:text-white truncate">AWB: {p.awb}</p>
                        </div>
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex">
                            <p className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                              Total Cost: {formatMoney(p.cost_transport_total_ron)}
                            </p>
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0">
                            <p>Date: {new Date(p.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
             </div>
          </div>
        </div>
      )}

      {/* Tab Content: Users */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Create New User</h3>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                  <input required type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                  <input required type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                  <input required type="text" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as Role})} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white transition-colors">
                  Save User
                </button>
              </form>
            </div>
          </div>
          <div className="md:col-span-2">
             <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {users.map(u => (
                    <li key={u.uid} className="flex flex-col hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div 
                        className="px-4 py-4 sm:px-6 flex items-center justify-between cursor-pointer"
                        onClick={() => setExpandedUser(expandedUser === u.uid ? null : u.uid)}
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                            {u.name} 
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                              {u.role}
                            </span>
                            {u.isBanned && (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                Banned
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-gray-400 dark:text-gray-500">
                            {expandedUser === u.uid ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                        </div>
                      </div>
                      {expandedUser === u.uid && (
                        <div className="px-4 py-4 sm:px-6 bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Loyalty Points: <span className="font-bold text-gray-900 dark:text-white">{u.loyaltyPoints}</span></p>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Orders: <span className="font-bold text-gray-900 dark:text-white">{orders.filter(o => o.user_id === u.uid).length}</span></p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {u.badges?.map(b => (
                                  <span key={b} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">
                                    <Award size={10} /> {b}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-col items-end justify-center gap-2">
                              <div className="text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-3 py-1 rounded-md border border-gray-200 dark:border-gray-700">
                                Password: <span className="font-mono">{u.password}</span>
                              </div>
                              {currentUser?.uid !== u.uid && (
                                <button 
                                  onClick={() => toggleUserBan(u.uid, u.isBanned || false)}
                                  className={`flex items-center gap-1 px-3 py-1 rounded-md text-sm font-medium transition-colors ${u.isBanned ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400'}`}
                                >
                                  {u.isBanned ? <><CheckCircle size={14} /> Unban User</> : <><Ban size={14} /> Ban User</>}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
             </div>
          </div>
        </div>
      )}

      {/* Tab Content: Tickets */}
      {activeTab === 'tickets' && (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
          {tickets.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">No support tickets found.</div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {tickets.map(ticket => {
                const user = users.find(u => u.uid === ticket.user_id);
                return (
                  <li key={ticket.id} className="flex flex-col">
                    <div 
                      className="px-4 py-4 sm:px-6 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      onClick={() => handleExpandTicket(ticket.id)}
                    >
                      <div className="flex items-center gap-3">
                        <MessageSquare className="text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                            {ticket.subject}
                            {ticket.hasUnreadAdmin && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">From: {user?.name || 'Unknown'} | {new Date(ticket.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${ticket.status === 'open' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                          {ticket.status}
                        </span>
                        {ticket.status === 'open' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); closeTicket(ticket.id); }}
                            className="text-xs bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded transition-colors"
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </div>
                    {expandedTicket === ticket.id && (
                      <div className="px-4 py-4 sm:px-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                        <div className="space-y-4 max-h-64 overflow-y-auto mb-4 p-2">
                          {ticket.messages.map(msg => (
                            <div key={msg.id} className={`flex flex-col ${msg.isAdmin ? 'items-end' : 'items-start'}`}>
                              <div className={`max-w-[80%] rounded-lg p-3 ${msg.isAdmin ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white'}`}>
                                <p className="text-xs font-bold mb-1 opacity-75">{msg.isAdmin ? 'You (Admin)' : msg.senderName}</p>
                                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                              </div>
                              <span className="text-[10px] text-gray-500 mt-1">{new Date(msg.timestamp).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                        {ticket.status === 'open' && (
                          <form onSubmit={(e) => handleReplyTicket(e, ticket.id)} className="flex gap-2">
                            <input 
                              type="text" 
                              value={replyMessage}
                              onChange={e => setReplyMessage(e.target.value)}
                              placeholder="Type a reply..." 
                              className="flex-1 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 border"
                            />
                            <button type="submit" className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors">
                              <Send size={16} />
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Tab Content: Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">Activity Logs</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Audit trail of admin actions.</p>
          </div>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
            {activityLogs.length === 0 ? (
              <li className="p-6 text-center text-gray-500 dark:text-gray-400">No activity logs found.</li>
            ) : (
              activityLogs.map(log => (
                <li key={log.id} className="px-4 py-3 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{log.action}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">By: {log.admin_email}</p>
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {/* Tab Content: News */}
      {activeTab === 'news' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Add News Article</h3>
          <form onSubmit={handleAddNews} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
              <input required type="text" value={newsTitle} onChange={e => setNewsTitle(e.target.value)} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Content</label>
              <textarea required rows={6} value={newsContent} onChange={e => setNewsContent(e.target.value)} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image URL (Optional)</label>
              <input type="url" value={newsImage} onChange={e => setNewsImage(e.target.value)} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white mt-4 transition-colors">
              Publish Article
            </button>
          </form>
        </div>
      )}

      {/* Tab Content: Settings */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Global Settings</h3>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Exchange Rate (RON/USD)</label>
                <input 
                  required 
                  type="number" 
                  step="0.01" 
                  value={localSettings.CURS_VALUTAR} 
                  onChange={e => setLocalSettings({...localSettings, CURS_VALUTAR: parseFloat(e.target.value)})} 
                  className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Kakobuy Tax (Decimal, e.g. 0.037 for 3.7%)</label>
                <input 
                  required 
                  type="number" 
                  step="0.001" 
                  value={localSettings.TAXA_KAKO} 
                  onChange={e => setLocalSettings({...localSettings, TAXA_KAKO: parseFloat(e.target.value)})} 
                  className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Admin Commission (Decimal, e.g. 0.12 for 12%)</label>
                <input 
                  required 
                  type="number" 
                  step="0.01" 
                  value={localSettings.COMISION_ADMIN} 
                  onChange={e => setLocalSettings({...localSettings, COMISION_ADMIN: parseFloat(e.target.value)})} 
                  className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                />
              </div>
              <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white mt-4 transition-colors">
                Save Settings
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Promo Codes</h3>
            <form onSubmit={handleAddPromo} className="space-y-4 mb-6">
              <div className="flex gap-2">
                <div className="flex-1">
                  <input 
                    required 
                    type="text" 
                    placeholder="Code (e.g. SUMMER20)"
                    value={newPromoCode} 
                    onChange={e => setNewPromoCode(e.target.value)} 
                    className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                  />
                </div>
                <div className="w-24">
                  <input 
                    required 
                    type="number" 
                    placeholder="% Off"
                    min="1" max="100"
                    value={newPromoDiscount} 
                    onChange={e => setNewPromoDiscount(e.target.value)} 
                    className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                  />
                </div>
                <button type="submit" className="flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black dark:focus:ring-white transition-colors">
                  Add
                </button>
              </div>
            </form>

            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {promoCodes.length === 0 ? (
                <li className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">No promo codes active.</li>
              ) : (
                promoCodes.map(promo => (
                  <li key={promo.code} className="py-3 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white">{promo.code}</span>
                      <span className="ml-2 text-sm text-green-600 dark:text-green-400">{promo.discountPercent}% OFF</span>
                    </div>
                    <button 
                      onClick={() => removePromoCode(promo.code)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm md:col-span-2">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Globe className="text-blue-500" />
              Cum să publici site-ul (Hosting Gratuit)
            </h3>
            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
              <p>Pentru a accesa site-ul de pe telefon sau de oriunde altundeva, urmează acești pași simpli:</p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Descarcă codul:</strong> Folosește opțiunea de Download/Export din platforma în care te afli pentru a salva toate fișierele într-un folder pe PC-ul tău.</li>
                <li><strong>Folosește Netlify Drop:</strong> Intră pe <a href="https://app.netlify.com/drop" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">drop.netlify.com</a>.</li>
                <li><strong>Trage folderul:</strong> Trage (drag & drop) folderul descărcat direct în pagina Netlify.</li>
                <li><strong>Gata!</strong> Vei primi instant un link public pe care îl poți accesa de oriunde.</li>
              </ol>
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-md border border-blue-200 dark:border-blue-800">
                <p className="font-medium text-blue-800 dark:text-blue-200">Notă importantă despre baza de date:</p>
                <p className="mt-1 text-blue-700 dark:text-blue-300">Momentan, site-ul salvează datele local (în browser). Dacă adaugi un produs de pe laptop, nu va apărea pe telefon. Pentru a sincroniza datele, următorul pas tehnic este conectarea la o bază de date cloud (ex: Firebase).</p>
              </div>
              <div className="mt-4 flex justify-center">
                <button 
                  onClick={seedDatabase}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  <Database size={16} />
                  Seed Database with Mock Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
