import { useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { formatINR } from '../../../utils/constants';

const CHART_MODES = [
  { id: 'dailySales', label: 'Daily Sales' },
  { id: 'weeklySales', label: 'Weekly Sales' },
  { id: 'monthlySales', label: 'Monthly Sales' },
  { id: 'yearlySales', label: 'Yearly Revenue' },
];

export default function AdminAnalyticsTab({
  analytics,
  dateFilter,
  setDateFilter,
  onApplyFilter,
}) {
  const [chartMode, setChartMode] = useState('dailySales');

  if (!analytics) {
    return (
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-10 text-center text-[#6E6278]">
        Loading real-time database analytics...
      </div>
    );
  }

  const series = analytics.charts?.[chartMode] || [];
  const maxVal = Math.max(1, ...series.map((d) => Number(d.revenue || 0)));

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-4 shadow-soft flex flex-wrap items-end gap-3 justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#6E6278] mb-1">Start Date</label>
            <input
              type="date"
              value={dateFilter.startDate}
              onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
              className="px-3 py-1.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6E6278] mb-1">End Date</label>
            <input
              type="date"
              value={dateFilter.endDate}
              onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
              className="px-3 py-1.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => onApplyFilter(dateFilter)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
          >
            <Calendar className="w-3.5 h-3.5" /> Apply Range
          </button>
          {(dateFilter.startDate || dateFilter.endDate) && (
            <button
              type="button"
              onClick={() => {
                const cleared = { startDate: '', endDate: '' };
                setDateFilter(cleared);
                onApplyFilter(cleared);
              }}
              className="px-3.5 py-2 rounded-full bg-[#F4EEFB] text-[#76529C] text-xs font-semibold"
            >
              Reset
            </button>
          )}
        </div>
        <span className="text-[11px] text-[#6E6278]">
          All metrics computed live from MySQL records
        </span>
      </div>

      {/* Primary Financial Breakdown (Gross vs Discounts vs Refunds vs Net Revenue) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={TrendingUp}
          label="Actual Net Revenue"
          value={formatINR(analytics.totalRevenueInr)}
          sub={`Monthly: ${formatINR(analytics.monthlyRevenueInr)}`}
          accent
        />
        <KpiCard
          icon={TrendingUp}
          label="Gross Sales"
          value={formatINR(analytics.grossSalesInr)}
          sub={`Discounts: -${formatINR(analytics.totalDiscountsInr)} • Refunds: -${formatINR(analytics.totalRefundsInr)}`}
        />
        <KpiCard
          icon={ShoppingBag}
          label="Orders"
          value={analytics.totalOrders}
          sub={`Today's Orders: ${analytics.todaysOrders}`}
        />
        <KpiCard
          icon={Users}
          label="Customers"
          value={analytics.totalCustomers}
          sub={`Unread Enquiries: ${analytics.newMessages}`}
        />
      </div>

      {/* Inventory & Product Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MiniStat label="Total Products" value={analytics.totalProducts} />
        <MiniStat label="Published & Active" value={analytics.activeProducts} />
        <MiniStat label="Out of Stock" value={analytics.outOfStockProducts} warn={analytics.outOfStockProducts > 0} />
        <MiniStat label="Low Stock Alerts" value={analytics.lowStockCount} warn={analytics.lowStockCount > 0} />
      </div>

      {/* All 11 Order Statuses Overview */}
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
        <h2 className="font-display text-2xl font-bold mb-4">Order Status Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {Object.entries(analytics.statusCounts || {}).map(([status, count]) => (
            <div
              key={status}
              className="p-3 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] text-center"
            >
              <p className="text-[11px] font-semibold text-[#6E6278]">{status}</p>
              <p className="font-display text-2xl font-bold text-[#76529C] mt-0.5">{count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Revenue Chart + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-2xl font-bold">Sales &amp; Revenue Chart</h2>
            <div className="flex flex-wrap gap-1.5">
              {CHART_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMode(m.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    chartMode === m.id
                      ? 'bg-[#76529C] text-white'
                      : 'bg-[#FAF6FF] text-[#6E6278] hover:bg-[#E6D9F5]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {series.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-[#6E6278] bg-[#FAF6FF] rounded-2xl">
              No completed sales data in this period yet.
            </div>
          ) : (
            <div className="h-56 flex items-end gap-2 sm:gap-3 pt-6 px-2 overflow-x-auto">
              {series.map((pt) => {
                const heightPct = Math.max(8, Math.round((Number(pt.revenue) / maxVal) * 100));
                return (
                  <div key={pt.label} className="flex-1 min-w-[42px] flex flex-col items-center group">
                    <span className="text-[10px] font-bold text-[#76529C] mb-1 opacity-85 group-hover:opacity-100">
                      {formatINR(pt.revenue)}
                    </span>
                    <div className="w-full max-w-[44px] h-36 flex items-end justify-center bg-[#FAF6FF] rounded-xl p-1">
                      <div
                        className="w-full rounded-lg bg-gradient-to-t from-[#76529C] to-[#B69AD8] transition-all duration-300"
                        style={{ height: `${heightPct}%` }}
                        title={`${pt.label}: ${formatINR(pt.revenue)}`}
                      />
                    </div>
                    <span className="text-[10px] text-[#6E6278] mt-1.5 truncate max-w-[64px]">
                      {pt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card space-y-4">
          <h2 className="font-display text-2xl font-bold">Category Performance</h2>
          {analytics.categoryPerformance?.length ? (
            <div className="space-y-3">
              {analytics.categoryPerformance.map((cat) => {
                const maxCat = Math.max(
                  1,
                  ...analytics.categoryPerformance.map((c) => Number(c.revenue || 0))
                );
                const wPct = Math.round((Number(cat.revenue) / maxCat) * 100);
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{cat.category}</span>
                      <span className="text-[#76529C]">
                        {cat.units} sold • {formatINR(cat.revenue)}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F4EEFB] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#76529C]"
                        style={{ width: `${Math.max(cat.units > 0 ? 6 : 0, wPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#6E6278]">No category sales recorded yet.</p>
          )}
        </div>
      </div>

      {/* Best Selling Products, Low Stock Alerts, Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
          <h3 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-[#76529C]" /> Best-Selling Products
          </h3>
          {analytics.bestSellingProducts?.length ? (
            <div className="space-y-2.5 text-xs">
              {analytics.bestSellingProducts.map((p) => (
                <div
                  key={p.sku || p.name}
                  className="flex justify-between items-center p-3 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5]"
                >
                  <div>
                    <p className="font-semibold text-[#39313F]">{p.name}</p>
                    <p className="text-[#6E6278]">{p.unitsSold} units sold</p>
                  </div>
                  <span className="font-bold text-[#76529C]">{formatINR(p.revenueInr)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6E6278]">No sales recorded yet.</p>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
          <h3 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" /> Low-Stock Alerts
          </h3>
          {analytics.lowStockItems?.length ? (
            <div className="space-y-2.5 text-xs">
              {analytics.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center p-3 rounded-2xl bg-amber-50/70 border border-amber-200"
                >
                  <div>
                    <p className="font-semibold text-[#39313F]">{item.name}</p>
                    <p className="text-[#6E6278]">SKU: {item.sku}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-amber-800 font-bold">
                    {item.stock_quantity} left
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6E6278]">All products are well stocked.</p>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-soft">
          <h3 className="font-display text-2xl font-bold mb-4">Recent Orders</h3>
          {analytics.recentOrders?.length ? (
            <div className="space-y-2.5 text-xs">
              {analytics.recentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex justify-between items-center p-3 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5]"
                >
                  <div>
                    <p className="font-bold text-[#76529C]">{ord.order_number}</p>
                    <p className="text-[#6E6278]">{ord.customer_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatINR(ord.total_inr)}</p>
                    <span className="text-[10px] font-semibold uppercase">{ord.order_status}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6E6278]">No orders placed yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, accent = false }) {
  return (
    <div
      className={`rounded-3xl border p-5 shadow-soft ${
        accent
          ? 'bg-gradient-to-br from-[#76529C] to-[#5B3D7B] text-white border-[#76529C]'
          : 'bg-white text-[#39313F] border-[#E6D9F5]'
      }`}
    >
      <div className="flex items-center justify-between">
        <p className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-[#E6D9F5]' : 'text-[#6E6278]'}`}>
          {label}
        </p>
        <Icon className={`w-4 h-4 ${accent ? 'text-[#E6D9F5]' : 'text-[#76529C]'}`} />
      </div>
      <p className="font-display text-3xl font-bold mt-1">{value}</p>
      {sub && <p className={`text-[11px] mt-1 ${accent ? 'text-[#E6D9F5]' : 'text-[#6E6278]'}`}>{sub}</p>}
    </div>
  );
}

function MiniStat({ label, value, warn = false }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E6D9F5] p-4 shadow-soft flex items-center justify-between">
      <span className="text-xs font-semibold text-[#6E6278]">{label}</span>
      <span className={`font-display text-2xl font-bold ${warn ? 'text-rose-600' : 'text-[#76529C]'}`}>
        {value}
      </span>
    </div>
  );
}
