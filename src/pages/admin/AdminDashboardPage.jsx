import { useEffect, useState } from 'react';
import {
  BarChart3,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  Tag,
  FileSpreadsheet,
  Settings,
  MessageSquare,
  Star,
  LogOut,
  Trash2,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { apiRequest } from '../../utils/api';
import SEO from '../../components/SEO';
import AdminAnalyticsTab from './components/AdminAnalyticsTab';
import AdminOrdersTab from './components/AdminOrdersTab';
import AdminProductsTab from './components/AdminProductsTab';
import AdminPaymentsTab from './components/AdminPaymentsTab';
import {
  AdminCustomersTab,
  AdminCouponsTab,
  AdminSettingsTab,
  AdminReportsTab,
} from './components/AdminOperationsTabs';

const TABS = [
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products & Stock', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'payments', label: 'Payments & COD', icon: CreditCard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'reports', label: 'Reports & Exports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'messages', label: 'Enquiries', icon: MessageSquare },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
];

export default function AdminDashboardPage() {
  const { token, admin, logoutAdmin } = useAuth();
  const { refreshConfig } = useStore();

  const [activeTab, setActiveTab] = useState('analytics');
  const [dateFilter, setDateFilter] = useState({ startDate: '', endDate: '' });

  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [inventoryData, setInventoryData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(null);
  const [messages, setMessages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newTestimonial, setNewTestimonial] = useState({
    customer_name: '',
    city: '',
    product_purchased: '',
    rating: 5,
    quote: '',
  });

  const showNotice = (msg) => {
    setError('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 4500);
  };

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(''), 6000);
  };

  const fetchAnalytics = async (range = dateFilter) => {
    if (!token) return;
    const qs = new URLSearchParams();
    if (range.startDate) qs.set('startDate', range.startDate);
    if (range.endDate) qs.set('endDate', range.endDate);
    const res = await apiRequest(`/api/admin/analytics?${qs.toString()}`, { token });
    setAnalytics(res.analytics);
  };

  const loadAll = async () => {
    if (!token) return;
    try {
      const [
        anRes,
        prodRes,
        invRes,
        catRes,
        ordRes,
        payRes,
        custRes,
        coupRes,
        setRes,
        msgRes,
        testRes,
      ] = await Promise.all([
        apiRequest('/api/admin/analytics', { token }),
        apiRequest('/api/admin/products', { token }),
        apiRequest('/api/admin/inventory', { token }),
        apiRequest('/api/admin/categories', { token }),
        apiRequest('/api/admin/orders', { token }),
        apiRequest('/api/admin/payments', { token }),
        apiRequest('/api/admin/customers', { token }),
        apiRequest('/api/admin/coupons', { token }),
        apiRequest('/api/admin/settings', { token }),
        apiRequest('/api/admin/messages', { token }),
        apiRequest('/api/admin/testimonials', { token }),
      ]);
      setAnalytics(anRes.analytics);
      setProducts(prodRes.products || []);
      setInventoryData(invRes);
      setCategories(catRes.categories || []);
      setOrders(ordRes.orders || []);
      setPayments(payRes.payments || []);
      setCustomers(custRes.customers || []);
      setCoupons(coupRes.coupons || []);
      setSettings(setRes.settings || null);
      setMessages(msgRes.messages || []);
      setTestimonials(testRes.testimonials || []);
    } catch (err) {
      showError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, [token]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', token, body: newCategory });
      setNewCategory({ name: '', description: '' });
      showNotice('Category added.');
      await loadAll();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleMessageStatus = async (msgId, status) => {
    await apiRequest(`/api/admin/messages/${msgId}/status`, {
      method: 'PUT',
      token,
      body: { status },
    });
    await loadAll();
  };

  const handleAddTestimonial = async (e) => {
    e.preventDefault();
    await apiRequest('/api/admin/testimonials', { method: 'POST', token, body: newTestimonial });
    setNewTestimonial({ customer_name: '', city: '', product_purchased: '', rating: 5, quote: '' });
    showNotice('Testimonial published.');
    await loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SEO title="Admin Control Center" noIndex />

      <div className="rounded-3xl lavender-band-gradient border border-[#E6D9F5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
            Vati&apos;s Crochet Corner • Production Control Center
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F]">
            Welcome, {admin?.name || 'Admin'}
          </h1>
          <p className="text-xs text-[#6E6278] mt-0.5">Role: {admin?.role || 'super_admin'}</p>
        </div>

        <button
          type="button"
          onClick={logoutAdmin}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border border-[#E6D9F5] text-[#39313F] hover:text-rose-600 text-xs sm:text-sm font-semibold shadow-soft"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {notice}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#76529C] text-white shadow-soft'
                  : 'bg-white border border-[#E6D9F5] text-[#39313F] hover:bg-[#F4EEFB]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'analytics' && (
        <AdminAnalyticsTab
          analytics={analytics}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
          onApplyFilter={fetchAnalytics}
        />
      )}

      {activeTab === 'products' && (
        <AdminProductsTab
          products={products}
          categories={categories}
          inventoryData={inventoryData}
          token={token}
          onRefresh={loadAll}
          onNotice={showNotice}
          onError={showError}
        />
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab
          orders={orders}
          token={token}
          onRefresh={loadAll}
          onNotice={showNotice}
          onError={showError}
        />
      )}

      {activeTab === 'payments' && (
        <AdminPaymentsTab
          settings={settings}
          setSettings={setSettings}
          payments={payments}
          token={token}
          onRefresh={loadAll}
          onSettingsSaved={async () => {
            await loadAll();
            await refreshConfig();
          }}
          onNotice={showNotice}
          onError={showError}
        />
      )}

      {activeTab === 'customers' && <AdminCustomersTab customers={customers} token={token} />}

      {activeTab === 'coupons' && (
        <AdminCouponsTab
          coupons={coupons}
          token={token}
          onRefresh={loadAll}
          onNotice={showNotice}
          onError={showError}
        />
      )}

      {activeTab === 'reports' && <AdminReportsTab token={token} />}

      {activeTab === 'settings' && (
        <AdminSettingsTab
          settings={settings}
          setSettings={setSettings}
          token={token}
          onSaved={async () => {
            await loadAll();
            await refreshConfig();
          }}
          onNotice={showNotice}
          onError={showError}
        />
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
            <h2 className="font-display text-2xl font-bold mb-4">Add Category</h2>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <input
                required
                type="text"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                placeholder="Category name"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <textarea
                rows={3}
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                placeholder="Category description"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#76529C] text-white text-xs font-semibold"
              >
                Create Category
              </button>
            </form>
          </div>
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft space-y-3">
            <h2 className="font-display text-2xl font-bold mb-2">Active Categories</h2>
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-[#6E6278]">{c.description}</p>
                </div>
                <span className="text-xs font-mono text-[#76529C]">/{c.slug}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card space-y-4">
          <h2 className="font-display text-2xl font-bold">Customer Enquiries</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#6E6278]">No enquiries received yet.</p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex flex-col sm:flex-row justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {m.subject}{' '}
                    <span className="text-xs text-[#76529C] font-normal">({m.inquiry_type})</span>
                  </p>
                  <p className="text-xs text-[#6E6278] mt-0.5">
                    From: {m.name} • {m.email} {m.phone ? `• ${m.phone}` : ''}
                  </p>
                  <p className="text-sm text-[#39313F] mt-2">{m.message}</p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => handleMessageStatus(m.id, e.target.value)}
                  className="self-start px-3 py-1.5 rounded-full border border-[#B69AD8] bg-white text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'testimonials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
            <h2 className="font-display text-2xl font-bold mb-4">Add Customer Review</h2>
            <form onSubmit={handleAddTestimonial} className="space-y-3">
              <input
                required
                type="text"
                value={newTestimonial.customer_name}
                onChange={(e) =>
                  setNewTestimonial({ ...newTestimonial, customer_name: e.target.value })
                }
                placeholder="Customer name"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <input
                type="text"
                value={newTestimonial.city}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, city: e.target.value })}
                placeholder="City"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <input
                type="text"
                value={newTestimonial.product_purchased}
                onChange={(e) =>
                  setNewTestimonial({ ...newTestimonial, product_purchased: e.target.value })
                }
                placeholder="Product purchased"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <textarea
                required
                rows={3}
                value={newTestimonial.quote}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                placeholder="Customer review text..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#76529C] text-white text-xs font-semibold"
              >
                Publish Review
              </button>
            </form>
          </div>
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft space-y-3">
            <h2 className="font-display text-2xl font-bold">Published Testimonials</h2>
            {testimonials.length === 0 ? (
              <p className="text-sm text-[#6E6278]">No testimonials published yet.</p>
            ) : (
              testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {t.customer_name} {t.city ? `• ${t.city}` : ''}
                    </p>
                    <p className="text-xs text-[#6E6278] italic mt-1">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/testimonials/${t.id}`, {
                        method: 'DELETE',
                        token,
                      });
                      await loadAll();
                    }}
                    className="text-rose-600 self-start p-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
