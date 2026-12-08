import { useState } from 'react';
import {
  Search,
  Eye,
  FileDown,
  Printer,
  Truck,
  CheckCircle2,
  Clock,
  MessageCircle,
  Mail,
  X,
  AlertCircle,
  Copy,
  HelpCircle,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../../utils/api';
import { formatINR, resolveImageUrl } from '../../../utils/constants';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

const COURIER_OPTIONS = [
  'Delhivery',
  'India Post',
  'DTDC',
  'BlueDart',
  'Xpressbees',
  'Ecom Express',
  'Shiprocket',
  'Local Delivery Rider',
  'Other Courier',
];

export default function AdminOrdersTab({ orders, token, onRefresh, onNotice, onError }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [statusNotif, setStatusNotif] = useState(null);
  const [riderShare, setRiderShare] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState('courier'); // courier | local_rider
  const [riderPhone, setRiderPhone] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  const [shippingForm, setShippingForm] = useState({
    courier_name: 'Delhivery',
    tracking_number: '',
    tracking_url: '',
  });

  const [paymentForm, setPaymentForm] = useState({
    payment_status: 'Pending',
    transaction_reference: '',
    notes: '',
  });

  const openOrderDetail = async (orderId) => {
    try {
      const res = await apiRequest(`/api/admin/orders/${orderId}`, { token });
      const ord = res.order;
      setSelectedOrder(ord);
      setNextStatus(ord.order_status);
      setStatusNote('');
      setStatusNotif(null);
      setRiderShare(res.riderShare || null);
      const existingCourier = ord.shipping?.courier_name || '';
      setDeliveryMode(existingCourier === 'Local Delivery Rider' ? 'local_rider' : 'courier');
      setShippingForm({
        courier_name: existingCourier || 'Delhivery',
        tracking_number: ord.shipping?.tracking_number || '',
        tracking_url: ord.shipping?.tracking_url || '',
      });
      setPaymentForm({
        payment_status: ord.payment_status || 'Pending',
        transaction_reference: ord.upi_utr || ord.payments?.[0]?.transaction_reference || '',
        notes: ord.payments?.[0]?.notes || '',
      });
    } catch (err) {
      onError(err.message);
    }
  };

  const handleConfirmUpiPaid = async () => {
    if (!selectedOrder) return;
    try {
      const res = await apiRequest(`/api/admin/orders/${selectedOrder.id}/payment`, {
        method: 'PUT',
        token,
        body: {
          payment_status: 'Paid',
          transaction_reference: paymentForm.transaction_reference || selectedOrder.upi_utr || 'UPI Verified',
          notes: paymentForm.notes || 'UPI payment confirmed in 7983312467@ybl',
        },
      });
      if (res.notifications) setStatusNotif(res.notifications);
      onNotice(
        res.autoConfirmed
          ? `UPI payment verified! Order ${selectedOrder.order_number} is now Confirmed.`
          : `UPI payment verified for ${selectedOrder.order_number}.`
      );
      await openOrderDetail(selectedOrder.id);
      if (res.notifications) setStatusNotif(res.notifications);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handlePaymentSave = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      const res = await apiRequest(`/api/admin/orders/${selectedOrder.id}/payment`, {
        method: 'PUT',
        token,
        body: paymentForm,
      });
      onNotice('Payment status updated.');
      await openOrderDetail(selectedOrder.id);
      if (res.notifications) setStatusNotif(res.notifications);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleStatusSave = async () => {
    if (!selectedOrder) return;
    try {
      const res = await apiRequest(`/api/admin/orders/${selectedOrder.id}/status`, {
        method: 'PUT',
        token,
        body: { order_status: nextStatus, note: statusNote },
      });
      setSelectedOrder(res.order);
      setStatusNote('');
      if (res.notifications) {
        setStatusNotif(res.notifications);
      } else if (res.deliveryBillWhatsapp) {
        setStatusNotif({ whatsapp: res.deliveryBillWhatsapp, email: null });
      }
      onNotice(`Order ${selectedOrder.order_number} updated to ${nextStatus}.`);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleShippingSave = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      const payload =
        deliveryMode === 'local_rider'
          ? {
              courier_name: 'Local Delivery Rider',
              tracking_number: shippingForm.tracking_number || '',
              tracking_url: '',
              rider_phone: riderPhone,
            }
          : {
              courier_name: shippingForm.courier_name,
              tracking_number: shippingForm.tracking_number,
              tracking_url: shippingForm.tracking_url,
            };

      const res = await apiRequest(`/api/admin/orders/${selectedOrder.id}/shipping`, {
        method: 'PUT',
        token,
        body: payload,
      });
      if (res.riderShare) setRiderShare(res.riderShare);
      onNotice('Delivery details saved! Tracking link updated automatically.');
      await openOrderDetail(selectedOrder.id);
      if (res.riderShare) setRiderShare(res.riderShare);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const filtered = orders.filter((ord) => {
    if (statusFilter !== 'all' && ord.order_status !== statusFilter) return false;
    if (methodFilter !== 'all' && ord.payment_method !== methodFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        ord.order_number?.toLowerCase().includes(q) ||
        ord.customer_name?.toLowerCase().includes(q) ||
        ord.customer_phone?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-4 shadow-soft flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#76529C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name, or mobile..."
            className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs font-semibold"
          >
            <option value="all">All Statuses ({orders.length})</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs font-semibold"
          >
            <option value="all">All Payment Methods</option>
            <option value="razorpay">Razorpay Online</option>
            <option value="upi">UPI QR</option>
            <option value="cod">Cash on Delivery (COD)</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="text-sm text-[#6E6278] text-center py-8">No matching orders found.</p>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E6D9F5] text-[11px] uppercase text-[#6E6278]">
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3 pr-4">Order Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEFB]">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF6FF]/60">
                  <td className="py-3 pr-4 font-bold text-[#76529C]">{ord.order_number}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#39313F]">{ord.customer_name}</p>
                    <p className="text-xs text-[#6E6278]">{ord.customer_phone}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#6E6278]">
                    {new Date(ord.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 pr-4 font-bold">{formatINR(ord.total_inr)}</td>
                  <td className="py-3 pr-4 text-xs">
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold ${
                        ord.payment_status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.payment_method?.toUpperCase()} {ord.payment_status}
                    </span>
                    {ord.upi_utr && (
                      <span className="block text-[10px] text-[#6E6278] mt-0.5">
                        UTR: {ord.upi_utr}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#E6D9F5] text-[#39313F] font-semibold">
                      {ord.order_status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openOrderDetail(ord.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> Manage
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadProtectedFile(
                          `/api/admin/orders/${ord.id}/invoice.pdf`,
                          token,
                          `Invoice-${ord.order_number}.pdf`
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E6D9F5] text-xs font-semibold hover:bg-[#F4EEFB]"
                    >
                      <FileDown className="w-3.5 h-3.5" /> Bill PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#39313F]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E6D9F5] max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6D9F5] pb-4">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#76529C]">
                  Order {selectedOrder.order_number}
                </h2>
                <p className="text-xs text-[#6E6278]">
                  Placed on {new Date(selectedOrder.created_at).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#FAF6FF] border border-[#E6D9F5] text-[#76529C] text-xs font-semibold"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> How Delivery Works
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6D9F5] text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadProtectedFile(
                      `/api/admin/orders/${selectedOrder.id}/invoice.pdf`,
                      token,
                      `Invoice-${selectedOrder.order_number}.pdf`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                >
                  <FileDown className="w-3.5 h-3.5" /> Bill PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-full bg-[#F4EEFB] text-[#76529C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showGuide && (
              <div className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#B69AD8] text-xs space-y-1.5 text-[#39313F]">
                <p className="font-bold text-[#76529C]">Simple Step-by-Step Delivery Guide:</p>
                <p><strong>Step 1 (Payment):</strong> Check your UPI app (`7983312467@ybl`) and click <em>Confirm UPI Paid</em>.</p>
                <p><strong>Step 2 (Crafting &amp; Packing):</strong> Update status to <em>Processing</em> while crafting, then <em>Packed</em> when ready.</p>
                <p><strong>Step 3A (Courier Company like India Post / Delhivery):</strong> Pick the courier, enter the Tracking ID from your receipt, and click Save — we automatically build the tracking link!</p>
                <p><strong>Step 3B (Local Delivery Rider):</strong> Choose <em>Local Delivery Rider</em>, copy/WhatsApp the <strong>Rider Link</strong> to your delivery boy. When he hands over the parcel, he taps <em>Mark Delivered</em> on his phone!</p>
                <p><strong>Step 4 (Notifications):</strong> Every status change notifies your customer on WhatsApp &amp; Email (if email was provided), and marking <em>Delivered</em> sends their PDF Bill!</p>
              </div>
            )}

            {/* Live Customer WhatsApp + Email Notification Result Banner */}
            {statusNotif && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5 text-xs">
                <p className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Customer Status Notification Update
                </p>

                {statusNotif.whatsapp && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white/80 p-2.5 rounded-xl border border-emerald-200">
                    <span>
                      <strong>WhatsApp:</strong>{' '}
                      {statusNotif.whatsapp.automatically_sent
                        ? `Automatically sent to +${statusNotif.whatsapp.recipient_phone}`
                        : `Ready to send in 1 click (Cloud API not active in .env)`}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {statusNotif.whatsapp.customerWhatsappUrl && (
                        <a
                          href={statusNotif.whatsapp.customerWhatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] text-white font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {statusNotif.whatsapp.invoiceDownloadUrl
                            ? 'Send PDF Bill on WhatsApp'
                            : 'Notify Customer on WhatsApp'}
                        </a>
                      )}
                      {statusNotif.whatsapp.invoiceDownloadUrl && (
                        <a
                          href={statusNotif.whatsapp.invoiceDownloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-emerald-300 text-emerald-800 font-semibold"
                        >
                          <FileDown className="w-3.5 h-3.5" /> PDF Bill Link
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {statusNotif.email && (
                  <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-emerald-200">
                    <Mail className="w-4 h-4 text-[#76529C]" />
                    <span>
                      <strong>Email:</strong>{' '}
                      {statusNotif.email.sent
                        ? `Sent to ${statusNotif.email.recipient}`
                        : statusNotif.email.status === 'no_customer_email'
                          ? 'Customer did not provide an email address.'
                          : `Not sent (${statusNotif.email.message || statusNotif.email.error})`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Customer Details */}
            <div className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] text-xs space-y-1">
              <p className="font-bold text-[#76529C] uppercase tracking-wider">Customer &amp; Delivery Address</p>
              <p className="text-sm font-semibold text-[#39313F]">
                {selectedOrder.customer_name} • {selectedOrder.customer_phone}
              </p>
              {selectedOrder.customer_email && <p>Email: {selectedOrder.customer_email}</p>}
              <p>
                {selectedOrder.shipping_address}
                {selectedOrder.landmark ? ` (Near ${selectedOrder.landmark})` : ''},{' '}
                {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
              </p>
            </div>

            {/* Ordered Items */}
            <div className="rounded-2xl border border-[#E6D9F5] p-4 space-y-3">
              <p className="text-xs font-bold text-[#76529C] uppercase tracking-wider">Ordered Items</p>
              {(selectedOrder.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-3">
                    {item.product_image_url && (
                      <img
                        src={resolveImageUrl(item.product_image_url)}
                        alt={item.product_name}
                        className="w-11 h-11 rounded-xl object-cover border border-[#E6D9F5]"
                      />
                    )}
                    <div>
                      <p className="font-semibold">{item.product_name}</p>
                      <p className="text-xs text-[#6E6278]">
                        SKU: {item.product_sku} • Colour: {item.selected_color || 'Standard'} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold">{formatINR(item.line_total_inr)}</span>
                </div>
              ))}
              <div className="border-t border-[#E6D9F5] pt-3 flex flex-wrap justify-between text-sm font-bold text-[#76529C]">
                <span>
                  Subtotal: {formatINR(selectedOrder.subtotal_inr)} | Shipping:{' '}
                  {formatINR(selectedOrder.delivery_charge_inr)} | Discount: -
                  {formatINR(selectedOrder.discount_inr)}
                </span>
                <span>Grand Total: {formatINR(selectedOrder.total_inr)}</span>
              </div>
            </div>

            {/* 3 Simple Control Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* STEP 1: Verify Payment */}
              <div className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] space-y-2.5">
                <p className="text-xs font-bold text-[#76529C] uppercase">1. Verify Payment</p>
                <p className="text-[11px] text-[#6E6278] leading-relaxed">
                  Check your UPI app for <strong>{formatINR(selectedOrder.total_inr)}</strong>{' '}
                  received on <strong>7983312467@ybl</strong>.
                </p>
                {selectedOrder.payment_status !== 'Paid' ? (
                  <button
                    type="button"
                    onClick={handleConfirmUpiPaid}
                    className="w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Confirm UPI Paid &amp; Accept
                  </button>
                ) : (
                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center">
                    ✓ Payment Verified
                  </div>
                )}

                <form onSubmit={handlePaymentSave} className="space-y-2 pt-1 border-t border-[#E6D9F5]">
                  <input
                    type="text"
                    value={paymentForm.transaction_reference}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })
                    }
                    placeholder="UTR / Transaction ID"
                    className="w-full px-3 py-1.5 rounded-xl border border-[#E6D9F5] bg-white text-xs"
                  />
                  <div className="flex gap-2">
                    <select
                      value={paymentForm.payment_status}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, payment_status: e.target.value })
                      }
                      className="flex-1 px-2.5 py-1.5 rounded-xl border border-[#E6D9F5] bg-white text-xs font-semibold"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#76529C] text-white text-xs font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </form>
              </div>

              {/* STEP 2: Update Order Status & Notify Customer */}
              <div className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] space-y-2.5">
                <p className="text-xs font-bold text-[#76529C] uppercase">2. Update Order Status</p>
                {selectedOrder.payment_status !== 'Paid' && selectedOrder.payment_method !== 'cod' && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-200 flex items-start gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    Verify prepaid payment first before moving order forward.
                  </p>
                )}
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-white text-xs font-semibold"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional note for customer"
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={handleStatusSave}
                  className="w-full py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                >
                  Update Status &amp; Notify
                </button>
                <p className="text-[10px] text-[#6E6278]">
                  Customer gets WhatsApp + Email updates (if email provided). <strong>Delivered</strong>{' '}
                  sends the PDF Bill.
                </p>
              </div>

              {/* STEP 3: Simple Courier OR Local Delivery Partner */}
              <form
                onSubmit={handleShippingSave}
                className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] space-y-2.5"
              >
                <p className="text-xs font-bold text-[#76529C] uppercase flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> 3. Handover / Delivery
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('courier')}
                    className={`py-1.5 rounded-lg font-semibold ${
                      deliveryMode === 'courier'
                        ? 'bg-[#76529C] text-white'
                        : 'bg-white border border-[#E6D9F5] text-[#39313F]'
                    }`}
                  >
                    Courier Company
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('local_rider')}
                    className={`py-1.5 rounded-lg font-semibold ${
                      deliveryMode === 'local_rider'
                        ? 'bg-[#76529C] text-white'
                        : 'bg-white border border-[#E6D9F5] text-[#39313F]'
                    }`}
                  >
                    Local Rider
                  </button>
                </div>

                {deliveryMode === 'courier' ? (
                  <>
                    <select
                      value={shippingForm.courier_name}
                      onChange={(e) =>
                        setShippingForm({ ...shippingForm, courier_name: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-white text-xs font-semibold"
                    >
                      {COURIER_OPTIONS.filter((c) => c !== 'Local Delivery Rider').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={shippingForm.tracking_number}
                      onChange={(e) =>
                        setShippingForm({ ...shippingForm, tracking_number: e.target.value })
                      }
                      placeholder="Tracking ID from courier receipt"
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-white text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                    >
                      Save &amp; Auto-Create Track Link
                    </button>
                    {selectedOrder.shipping?.tracking_url && (
                      <a
                        href={selectedOrder.shipping.tracking_url}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-center text-[11px] text-[#76529C] font-semibold underline"
                      >
                        Open Courier Tracking Page →
                      </a>
                    )}
                  </>
                ) : (
                  <div className="space-y-2 text-xs">
                    <input
                      type="tel"
                      value={riderPhone}
                      onChange={(e) => setRiderPhone(e.target.value)}
                      placeholder="Rider WhatsApp (optional)"
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-white text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                    >
                      Generate Rider Update Link
                    </button>
                    {riderShare && (
                      <div className="flex gap-1.5 pt-1">
                        <a
                          href={riderShare.riderWhatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-full bg-[#25D366] text-white text-[11px] font-semibold"
                        >
                          <MessageCircle className="w-3 h-3" /> Send to Rider
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(riderShare.deliveryLink);
                            onNotice('Delivery Rider link copied!');
                          }}
                          className="px-2.5 py-1.5 rounded-full bg-white border border-[#E6D9F5] text-[#76529C] text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>

            {/* Order History Timeline */}
            <div>
              <h3 className="font-display text-2xl font-bold mb-3">Order History Timeline</h3>
              <div className="space-y-2.5 border-l-2 border-[#E6D9F5] pl-4 ml-2 text-xs">
                {(selectedOrder.timeline || []).map((ev) => (
                  <div key={ev.id} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#76529C] absolute -left-[22px] top-1" />
                    <p className="font-semibold">
                      {ev.previous_status ? `${ev.previous_status} → ` : ''}
                      {ev.new_status}
                      <span className="text-[#6E6278] font-normal ml-2">by {ev.updated_by_name}</span>
                    </p>
                    <p className="text-[#6E6278] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(ev.created_at).toLocaleString('en-IN')}
                    </p>
                    {ev.note && <p className="text-[#76529C]">{ev.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
