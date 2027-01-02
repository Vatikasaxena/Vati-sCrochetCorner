import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Truck, CheckCircle2, Phone, MapPin, Package } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatINR } from '../utils/constants';
import SEO from '../components/SEO';

export default function DeliveryPartnerPage() {
  const { orderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [order, setOrder] = useState(null);
  const [riderName, setRiderName] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/delivery/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message || 'Invalid or expired delivery link.'))
      .finally(() => setLoading(false));
  }, [orderNumber, token]);

  const handleUpdate = async (nextStatus) => {
    setUpdating(true);
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/api/delivery/${encodeURIComponent(orderNumber)}/update`, {
        method: 'POST',
        body: {
          token,
          order_status: nextStatus,
          rider_name: riderName.trim() || undefined,
          note: note.trim() || undefined,
        },
      });
      setOrder(res.order);
      setMessage(`Order marked as "${nextStatus}"! Store & customer have been updated.`);
    } catch (err) {
      setError(err.message || 'Could not update delivery status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center text-[#76529C]">
        Loading delivery task...
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-display text-3xl font-bold text-[#39313F]">Link Unavailable</h1>
        <p className="text-sm text-rose-600">{error}</p>
      </div>
    );
  }

  const fullAddress = `${order.shipping_address}${
    order.landmark ? ` (Near ${order.landmark})` : ''
  }, ${order.city}, ${order.state} - ${order.pincode}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <SEO title={`Delivery Task ${order.order_number}`} noIndex />

      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex items-center justify-between border-b border-[#E6D9F5] pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#76529C]">
              Delivery Partner Portal
            </span>
            <h1 className="font-display text-3xl font-bold text-[#39313F]">
              {order.order_number}
            </h1>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#F4EEFB] text-[#76529C] text-xs font-bold">
            {order.order_status}
          </span>
        </div>

        {message && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        {/* Customer Info */}
        <div className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] space-y-2.5 text-sm">
          <p className="font-bold text-[#39313F]">{order.customer_name}</p>
          <p className="text-xs text-[#6E6278]">{fullAddress}</p>
          <p className="text-xs font-semibold text-[#76529C]">
            Payment: {order.payment_status} ({formatINR(order.total_inr)})
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={`tel:${order.customer_phone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
            >
              <Phone className="w-3.5 h-3.5" /> Call Customer
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#B69AD8] text-[#76529C] text-xs font-semibold"
            >
              <MapPin className="w-3.5 h-3.5" /> Open in Maps
            </a>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-1.5 text-xs border-b border-[#E6D9F5] pb-4">
          <p className="font-bold text-[#76529C] uppercase flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" /> Parcel Contents
          </p>
          {(order.items || []).map((it) => (
            <p key={it.id} className="text-[#39313F]">
              • {it.product_name} ({it.selected_color || 'Standard'}) × {it.quantity}
            </p>
          ))}
        </div>

        {/* Rider Actions */}
        {order.order_status !== 'Delivered' ? (
          <div className="space-y-3">
            <input
              type="text"
              value={riderName}
              onChange={(e) => setRiderName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Delivery note (e.g. Handed to customer at gate)"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleUpdate('Out for Delivery')}
                className="inline-flex items-center justify-center gap-2 py-3 rounded-full border border-[#B69AD8] text-[#76529C] hover:bg-[#F4EEFB] text-sm font-semibold"
              >
                <Truck className="w-4 h-4" />
                Out for Delivery
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleUpdate('Delivered')}
                className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-soft"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark Delivered
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold text-center">
            ✓ This parcel has been marked Delivered!
          </div>
        )}
      </div>
    </div>
  );
}
