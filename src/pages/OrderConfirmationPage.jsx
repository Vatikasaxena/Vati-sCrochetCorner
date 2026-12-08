import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  PackageSearch,
  Copy,
  Check,
  Smartphone,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatINR } from '../utils/constants';
import SEO from '../components/SEO';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { state } = useLocation();
  const order = state?.order || null;
  const upiPayment = state?.upiPayment || null;
  const waInfo = state?.whatsappNotification || null;
  const paymentSuccess = Boolean(state?.paymentSuccess || order?.payment_status === 'Paid');
  const paymentFailedMessage = state?.paymentFailedMessage || '';

  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [utrSaved, setUtrSaved] = useState(order?.upi_utr || '');
  const [utrSubmitting, setUtrSubmitting] = useState(false);
  const [utrError, setUtrError] = useState('');

  useEffect(() => {
    if (upiPayment?.upiUri && !paymentSuccess) {
      QRCode.toDataURL(upiPayment.upiUri, {
        width: 260,
        margin: 2,
        color: { dark: '#39313F', light: '#FFFFFF' },
      })
        .then(setQrDataUrl)
        .catch(() => {});
    }
  }, [upiPayment, paymentSuccess]);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <SEO title={`Track Order ${orderNumber}`} />
        <PackageSearch className="w-12 h-12 text-[#76529C] mx-auto" />
        <h1 className="font-display text-3xl font-bold text-[#39313F]">
          Verify Order #{orderNumber}
        </h1>
        <p className="text-sm text-[#6E6278]">
          Enter your Order Number and checkout mobile number on the Track My Order page to view your
          order details.
        </p>
        <Link
          to={`/track-order?order=${encodeURIComponent(orderNumber || '')}`}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#76529C] text-white text-sm font-semibold"
        >
          Go to Track My Order <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleCopyUpi = () => {
    if (!upiPayment?.upiId) return;
    navigator.clipboard?.writeText(upiPayment.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!utrInput.trim()) return;
    setUtrSubmitting(true);
    setUtrError('');
    try {
      const res = await apiRequest(`/api/orders/${order.order_number}/submit-utr`, {
        method: 'POST',
        body: { phone: order.customer_phone, upi_utr: utrInput.trim() },
      });
      setUtrSaved(res.upi_utr);
      setUtrInput('');
    } catch (err) {
      setUtrError(err.message || 'Could not save UTR. Please share on WhatsApp.');
    } finally {
      setUtrSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <SEO title={`Order ${order.order_number}`} />

      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-10 shadow-card space-y-7">
        <div className="text-center">
          <div
            className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3 ${
              paymentFailedMessage
                ? 'bg-rose-50 text-rose-600'
                : 'bg-[#F4EEFB] text-[#76529C]'
            }`}
          >
            {paymentFailedMessage ? (
              <AlertTriangle className="w-8 h-8" />
            ) : (
              <CheckCircle2 className="w-8 h-8" />
            )}
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
            {paymentSuccess
              ? 'Payment Verified • Order Confirmed'
              : paymentFailedMessage
                ? 'Pending Payment • Action Required'
                : order.payment_method === 'cod'
                  ? 'COD Order Placed'
                  : 'Order Created • Complete UPI Payment'}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
            Order #{order.order_number}
          </h1>
          <p className="text-sm text-[#6E6278] mt-1">
            {paymentSuccess
              ? 'Your online payment has been verified! Your handmade crochet order is now confirmed.'
              : paymentFailedMessage
                ? paymentFailedMessage
                : order.payment_method === 'cod'
                  ? 'Your Cash on Delivery order has been placed and will be reviewed shortly.'
                  : `Scan the unique QR code below to pay ${formatINR(order.total_inr)}. Once payment is verified, your order will move forward for crafting and delivery.`}
          </p>
        </div>

        {/* Dynamic Unique UPI QR Code Section (when not yet paid and not COD) */}
        {upiPayment && !paymentSuccess && order.payment_method !== 'cod' && (
          <div className="rounded-3xl lavender-band-gradient border border-[#B69AD8] p-6 sm:p-8 text-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#76529C]">
              Scan &amp; Pay with Any UPI App (GPay, PhonePe, Paytm, BHIM)
            </p>

            {qrDataUrl && (
              <div className="inline-block p-3.5 bg-white rounded-3xl border border-[#E6D9F5] shadow-lavender">
                <img
                  src={qrDataUrl}
                  alt={`UPI QR Code for Order ${order.order_number}`}
                  className="w-52 h-52 sm:w-56 sm:h-56"
                />
              </div>
            )}

            <div className="space-y-1">
              <p className="text-2xl font-bold text-[#39313F]">
                Amount: <span className="text-[#76529C]">{formatINR(upiPayment.amount)}</span>
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E6D9F5] text-xs font-semibold text-[#39313F]">
                <span>UPI ID: {upiPayment.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="text-[#76529C] inline-flex items-center gap-1 hover:underline"
                >
                  {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUpi ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div>
              <a
                href={upiPayment.upiUri}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-xs font-semibold shadow-soft"
              >
                <Smartphone className="w-4 h-4" />
                Open UPI App on Mobile
              </a>
            </div>

            <div className="pt-3 border-t border-[#DFCFF3] max-w-md mx-auto">
              {utrSaved ? (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  UPI Reference (UTR) submitted: <strong>{utrSaved}</strong>. We will verify your
                  payment shortly and update your order status!
                </div>
              ) : (
                <form onSubmit={handleSubmitUtr} className="space-y-2">
                  <label className="block text-xs font-semibold text-[#39313F]">
                    Already paid? Enter your 12-digit UPI Transaction ID / UTR:
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      type="text"
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value)}
                      placeholder="e.g. 434012345678"
                      className="flex-1 px-3.5 py-2 rounded-full border border-[#B69AD8] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#76529C]"
                    />
                    <button
                      type="submit"
                      disabled={utrSubmitting}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {utrSubmitting ? 'Saving...' : 'Submit UTR'}
                    </button>
                  </div>
                  {utrError && <p className="text-xs text-rose-600">{utrError}</p>}
                </form>
              )}
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] p-5 space-y-2.5 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#76529C]">
            Order Items
          </p>
          {(order.items || []).map((item) => (
            <div key={item.id} className="flex justify-between">
              <span>
                {item.product_name} ({item.selected_color || 'Standard'}) × {item.quantity}
              </span>
              <span className="font-semibold">{formatINR(item.line_total_inr)}</span>
            </div>
          ))}
          <div className="border-t border-[#E6D9F5] pt-2 flex justify-between font-bold text-[#39313F]">
            <span>Total</span>
            <span className="text-[#76529C]">{formatINR(order.total_inr)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {waInfo?.customerConfirmUrl && (
            <a
              href={waInfo.customerConfirmUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Contact / Share Receipt on WhatsApp
            </a>
          )}
          <Link
            to={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#B69AD8] text-[#76529C] hover:bg-[#F4EEFB] text-sm font-semibold"
          >
            <PackageSearch className="w-4 h-4" />
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
