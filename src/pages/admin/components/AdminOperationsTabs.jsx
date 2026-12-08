import { useState } from 'react';
import { Search, FileDown, Trash2, Plus, Save } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../../utils/api';
import { formatINR } from '../../../utils/constants';

export function AdminCustomersTab({ customers, token }) {
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return c.full_name?.toLowerCase().includes(q) || c.phone?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-4 shadow-soft flex flex-wrap justify-between gap-3 items-center">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#76529C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name or mobile number..."
            className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            downloadProtectedFile('/api/admin/customers/export.csv', token, 'customers-report.csv')
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
        >
          <FileDown className="w-3.5 h-3.5" /> Export Customers CSV
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card space-y-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-[#6E6278] text-center py-8">No customer records found yet.</p>
        ) : (
          filtered.map((c) => (
            <div key={c.id} className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="font-semibold text-sm text-[#39313F]">
                    {c.full_name}
                    {Number(c.total_orders) > 1 && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#E6D9F5] text-[#76529C] text-[10px] font-bold">
                        Repeat Customer
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#6E6278]">
                    {c.phone} {c.email ? `• ${c.email}` : ''}
                  </p>
                  <p className="text-xs text-[#6E6278] mt-0.5">
                    {c.address}, {c.city}, {c.state} - {c.pincode}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-[#76529C] text-sm">{formatINR(c.total_spent_inr)}</p>
                  <p className="text-[#6E6278]">{c.total_orders} order(s)</p>
                  {c.last_order_at && (
                    <p className="text-[11px] text-[#6E6278]">
                      Last: {new Date(c.last_order_at).toLocaleDateString('en-IN')}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                    className="text-[#76529C] font-semibold hover:underline mt-1"
                  >
                    {expandedId === c.id ? 'Hide Orders' : 'View Orders'}
                  </button>
                </div>
              </div>
              {expandedId === c.id && c.orders?.length > 0 && (
                <div className="border-t border-[#E6D9F5] pt-2 text-xs space-y-1">
                  {c.orders.map((ord) => (
                    <div key={ord.id} className="flex justify-between">
                      <span>
                        {ord.order_number} ({ord.order_status}) —{' '}
                        {new Date(ord.created_at).toLocaleDateString('en-IN')}
                      </span>
                      <span className="font-semibold">{formatINR(ord.total_inr)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminCouponsTab({ coupons, token, onRefresh, onNotice, onError }) {
  const [form, setForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '10',
    min_order_inr: '299',
    max_discount_inr: '',
    usage_limit: '',
    expires_at: '',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/coupons', { method: 'POST', token, body: form });
      setForm({
        code: '',
        description: '',
        discount_type: 'percentage',
        discount_value: '10',
        min_order_inr: '299',
        max_discount_inr: '',
        usage_limit: '',
        expires_at: '',
      });
      onNotice('Coupon created.');
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-5 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft space-y-3"
      >
        <h2 className="font-display text-2xl font-bold">Create Discount Coupon</h2>
        <input
          required
          type="text"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          placeholder="Coupon Code (e.g. LAVENDER10)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm uppercase"
        />
        <input
          type="text"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short description"
          className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <input
            required
            type="number"
            min="1"
            value={form.discount_value}
            onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
            placeholder="Value"
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            min="0"
            value={form.min_order_inr}
            onChange={(e) => setForm({ ...form, min_order_inr: e.target.value })}
            placeholder="Min Order ₹"
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
          <input
            type="number"
            min="0"
            value={form.max_discount_inr}
            onChange={(e) => setForm({ ...form, max_discount_inr: e.target.value })}
            placeholder="Max Disc ₹"
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
          <input
            type="number"
            min="1"
            value={form.usage_limit}
            onChange={(e) => setForm({ ...form, usage_limit: e.target.value })}
            placeholder="Usage Limit"
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6E6278] mb-1">Expiry Date (Optional)</label>
          <input
            type="date"
            value={form.expires_at}
            onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#76529C] text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </form>

      <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft space-y-3">
        <h2 className="font-display text-2xl font-bold">Active &amp; Past Coupons</h2>
        {coupons.length === 0 ? (
          <p className="text-sm text-[#6E6278]">No coupons created yet.</p>
        ) : (
          coupons.map((cp) => (
            <div
              key={cp.id}
              className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex flex-wrap justify-between items-center gap-3 text-xs"
            >
              <div>
                <p className="font-bold text-sm text-[#76529C]">{cp.code}</p>
                <p className="text-[#39313F]">
                  {cp.discount_type === 'percentage'
                    ? `${cp.discount_value}% OFF`
                    : `${formatINR(cp.discount_value)} OFF`}{' '}
                  • Min order: {formatINR(cp.min_order_inr)} • Used: {cp.used_count}
                  {cp.usage_limit ? `/${cp.usage_limit}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/coupons/${cp.id}`, {
                      method: 'PUT',
                      token,
                      body: { is_active: !cp.is_active },
                    });
                    await onRefresh();
                  }}
                  className={`px-3 py-1 rounded-full font-semibold ${
                    cp.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {cp.is_active ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/coupons/${cp.id}`, { method: 'DELETE', token });
                    await onRefresh();
                  }}
                  className="text-rose-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminSettingsTab({ settings, setSettings, token, onSaved, onNotice, onError }) {
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        token,
        body: settings,
      });
      onNotice('Business settings saved and published to storefront!');
      await onSaved();
    } catch (err) {
      onError(err.message);
    }
  };

  if (!settings) return null;

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-8 shadow-card space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Business, Shipping &amp; Storefront Settings</h2>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#76529C] text-white text-xs font-semibold shadow-soft"
        >
          <Save className="w-4 h-4" /> Save All Settings
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <InputField label="Business Name" value={settings.business_name} onChange={(v) => setSettings({ ...settings, business_name: v })} />
        <InputField label="Tagline" value={settings.tagline} onChange={(v) => setSettings({ ...settings, tagline: v })} />
        <InputField label="Announcement Banner" value={settings.announcement_text} onChange={(v) => setSettings({ ...settings, announcement_text: v })} />
        <InputField label="Phone" value={settings.phone} onChange={(v) => setSettings({ ...settings, phone: v })} />
        <InputField label="WhatsApp Number (with 91)" value={settings.whatsapp_number} onChange={(v) => setSettings({ ...settings, whatsapp_number: v })} />
        <InputField label="Business UPI ID (e.g. 7983312467@ybl)" value={settings.upi_id} onChange={(v) => setSettings({ ...settings, upi_id: v })} />
        <InputField label="UPI Payee Display Name" value={settings.upi_payee_name} onChange={(v) => setSettings({ ...settings, upi_payee_name: v })} />
        <InputField label="Email" value={settings.email} onChange={(v) => setSettings({ ...settings, email: v })} />
        <div>
          <label className="block font-semibold text-[#39313F] mb-1">Shipping Charge Mode</label>
          <select
            value={settings.shipping_mode || 'free'}
            onChange={(e) => setSettings({ ...settings, shipping_mode: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
          >
            <option value="free">Temporary Free Shipping (₹0)</option>
            <option value="percentage">Percentage of Selling Price (e.g. 10%)</option>
            <option value="flat">Flat Rate (₹)</option>
          </select>
        </div>
        <InputField label="Shipping Percentage (%)" type="number" step="0.1" value={settings.shipping_percentage} onChange={(v) => setSettings({ ...settings, shipping_percentage: v })} />
        <InputField label="Flat Shipping Charge (₹)" type="number" value={settings.default_shipping_inr} onChange={(v) => setSettings({ ...settings, default_shipping_inr: v })} />
        <InputField label="Free Shipping Above (₹, 0 = always charge)" type="number" value={settings.free_shipping_threshold_inr} onChange={(v) => setSettings({ ...settings, free_shipping_threshold_inr: v })} />
        <InputField label="Tax Rate (%)" type="number" step="0.1" value={settings.tax_rate_percent} onChange={(v) => setSettings({ ...settings, tax_rate_percent: v })} />
        <InputField label="Instagram URL" value={settings.instagram_url} onChange={(v) => setSettings({ ...settings, instagram_url: v })} />
        <InputField label="YouTube URL" value={settings.youtube_url} onChange={(v) => setSettings({ ...settings, youtube_url: v })} />
        <InputField label="Facebook URL" value={settings.facebook_url} onChange={(v) => setSettings({ ...settings, facebook_url: v })} />
        <InputField label="Logo URL (optional)" value={settings.logo_url} onChange={(v) => setSettings({ ...settings, logo_url: v })} />
        <InputField label="Banner Image URL (optional)" value={settings.banner_url} onChange={(v) => setSettings({ ...settings, banner_url: v })} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {[
          ['return_policy', 'Return Policy'],
          ['refund_policy', 'Refund Policy'],
          ['privacy_policy', 'Privacy Policy'],
          ['terms_conditions', 'Terms & Conditions'],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="block font-semibold text-[#39313F] mb-1">{label}</label>
            <textarea
              rows={3}
              value={settings[key] || ''}
              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
            />
          </div>
        ))}
      </div>
    </form>
  );
}

export function AdminReportsTab({ token }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const reportTypes = [
    { id: 'daily_sales', title: 'Daily Sales Report', desc: 'Day-by-day revenue, discounts, and refunds' },
    { id: 'monthly_sales', title: 'Monthly Sales Report', desc: 'Month-over-month net revenue summary' },
    { id: 'yearly_sales', title: 'Yearly Sales Report', desc: 'Annual business revenue breakdown' },
    { id: 'orders', title: 'Complete Orders Report', desc: 'All orders with customer, shipping & totals' },
    { id: 'customers', title: 'Customer Records Report', desc: 'Verified customers, repeat orders & spend' },
    { id: 'inventory', title: 'Inventory & Stock Report', desc: 'Current SKUs, prices, stock levels & status' },
    { id: 'product_performance', title: 'Product Performance Report', desc: 'Units sold & revenue per handmade SKU' },
  ];

  const downloadReport = (type, format) => {
    const qs = new URLSearchParams({ type, format });
    if (startDate) qs.set('startDate', startDate);
    if (endDate) qs.set('endDate', endDate);
    downloadProtectedFile(`/api/admin/reports/export?${qs.toString()}`, token, `${type}-report.${format}`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-5 shadow-soft flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-[#6E6278] mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6E6278] mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft flex flex-col justify-between space-y-4"
          >
            <div>
              <h3 className="font-display text-2xl font-bold text-[#39313F]">{r.title}</h3>
              <p className="text-xs text-[#6E6278] mt-1">{r.desc}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => downloadReport(r.id, 'csv')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full border border-[#B69AD8] text-[#76529C] text-xs font-semibold hover:bg-[#F4EEFB]"
              >
                <FileDown className="w-3.5 h-3.5" /> CSV
              </button>
              <button
                type="button"
                onClick={() => downloadReport(r.id, 'pdf')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold hover:bg-[#5B3D7B]"
              >
                <FileDown className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', step }) {
  return (
    <div>
      <label className="block font-semibold text-[#39313F] mb-1">{label}</label>
      <input
        type={type}
        step={step}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
      />
    </div>
  );
}
