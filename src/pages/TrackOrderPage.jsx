import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, CheckCircle2, Truck, Clock, ExternalLink } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatINR } from '../utils/constants';
import SEO from '../components/SEO';

const PROGRESS_STEPS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await apiRequest('/api/orders/track', {
        method: 'POST',
        body: { order_number: orderNumber.trim(), phone: phone.trim() },
      });
      setOrder(res.order);
    } catch (err) {
      setError(err.message || 'Could not verify order details.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order ? PROGRESS_STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <SEO
        title="Track My Order"
        description="Track your Vati's Crochet Corner handmade order live using your Order Number and checkout mobile number."
      />

      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          Live Order Status
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#39313F] mt-1">
          Track My Order
        </h1>
        <p className="text-sm text-[#6E6278] mt-2">
          Enter your sequential Order Number (e.g. <strong>VCC-000001</strong>) and the mobile
          number used during checkout. No login required.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-8 shadow-card grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
            Order Number *
          </label>
          <input
            required
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="VCC-000001"
            className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
            Checkout Mobile Number *
          </label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-50 text-white text-sm font-semibold shadow-soft"
        >
          <PackageSearch className="w-4 h-4" />
          {loading ? 'Checking...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-7 sm:p-8 shadow-card space-y-7 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6D9F5] pb-5">
            <div>
              <p className="text-xs text-[#6E6278]">Order Number</p>
              <h2 className="font-display text-3xl font-bold text-[#76529C]">
                {order.order_number}
              </h2>
              <p className="text-xs text-[#6E6278] mt-0.5">
                Placed on {new Date(order.created_at).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#F4EEFB] text-[#76529C] text-xs font-bold uppercase tracking-wider">
                {order.order_status}
              </span>
              <p className="text-sm font-bold text-[#39313F] mt-1.5">
                Total: {formatINR(order.total_inr)} ({order.payment_status})
              </p>
            </div>
          </div>

          {/* Progress Stepper for Active Flow */}
          {currentStepIdx >= 0 && (
            <div className="overflow-x-auto pb-2">
              <div className="flex items-center justify-between min-w-[560px]">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div key={step} className="flex-1 flex flex-col items-center text-center relative">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 ${
                          completed
                            ? 'bg-[#76529C] text-white shadow-soft'
                            : 'bg-[#F4EEFB] text-[#8D7F99] border border-[#E6D9F5]'
                        }`}
                      >
                        {completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span
                        className={`mt-2 text-[11px] font-semibold ${
                          completed ? 'text-[#76529C]' : 'text-[#8D7F99]'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Courier & Tracking Info */}
          {(order.shipping?.courier_name || order.shipping?.tracking_number) && (
            <div className="rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-[#76529C]" />
                <div className="text-xs">
                  <p className="font-semibold text-[#39313F]">
                    Courier: {order.shipping.courier_name || 'Assigned'}
                  </p>
                  {order.shipping.tracking_number && (
                    <p className="text-[#6E6278]">
                      Tracking #: <strong>{order.shipping.tracking_number}</strong>
                    </p>
                  )}
                </div>
              </div>
              {order.shipping.tracking_url && (
                <a
                  href={order.shipping.tracking_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                >
                  Track Package <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Complete Order Timeline */}
          <div>
            <h3 className="font-display text-2xl font-bold text-[#39313F] mb-4">
              Order Timeline
            </h3>
            <div className="space-y-3 border-l-2 border-[#E6D9F5] pl-5 ml-2">
              {(order.timeline || []).map((ev) => (
                <div key={ev.id} className="relative">
                  <span className="w-3 h-3 rounded-full bg-[#76529C] absolute -left-[27px] top-1.5 ring-4 ring-[#FFFBFF]" />
                  <p className="text-sm font-semibold text-[#39313F]">{ev.new_status}</p>
                  <p className="text-xs text-[#6E6278] flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {new Date(ev.created_at).toLocaleString('en-IN')}
                  </p>
                  {ev.note && <p className="text-xs text-[#76529C] mt-1">{ev.note}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Items Ordered */}
          <div className="border-t border-[#E6D9F5] pt-5">
            <h3 className="font-display text-xl font-bold text-[#39313F] mb-3">Ordered Items</h3>
            <div className="space-y-2 text-sm">
              {(order.items || []).map((it) => (
                <div key={it.id} className="flex justify-between">
                  <span>
                    {it.product_name} ({it.selected_color || 'Standard'}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(it.line_total_inr)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
