import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, QrCode, Tag, X, Smartphone, CreditCard, Banknote } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../utils/api';
import { formatINR, calculateShippingCharge } from '../utils/constants';
import SEO from '../components/SEO';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, storeConfig, clearCart } = useCart();

  const paymentSettings = storeConfig.paymentSettings || {
    onlinePaymentEnabled: true,
    codEnabled: false,
    upiQrEnabled: true,
    razorpayConfigured: false,
  };

  const defaultMethod =
    paymentSettings.onlinePaymentEnabled && paymentSettings.razorpayConfigured
      ? 'razorpay'
      : paymentSettings.upiQrEnabled || paymentSettings.onlinePaymentEnabled
        ? 'upi'
        : paymentSettings.codEnabled
          ? 'cod'
          : 'upi';

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    payment_method: defaultMethod,
    customer_notes: '',
  });

  useEffect(() => {
    setForm((prev) => {
      if (prev.payment_method === 'cod' && !paymentSettings.codEnabled) {
        return { ...prev, payment_method: defaultMethod };
      }
      if (prev.payment_method === 'razorpay' && !paymentSettings.razorpayConfigured) {
        return { ...prev, payment_method: defaultMethod };
      }
      return prev;
    });
  }, [paymentSettings.codEnabled, paymentSettings.razorpayConfigured, defaultMethod]);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#39313F]">Your cart is empty</h1>
        <Link
          to="/shop"
          className="inline-block mt-4 px-6 py-3 rounded-full bg-[#76529C] text-white text-sm font-semibold"
        >
          Browse Handmade Products
        </Link>
      </div>
    );
  }

  const discountInr = Number(appliedCoupon?.discount_inr || 0);
  const afterDiscount = Math.max(0, subtotal - discountInr);
  const deliveryCharge = calculateShippingCharge(afterDiscount, storeConfig);
  const taxRate = Number(storeConfig.taxRatePercent || 0);
  const taxInr = Number(((afterDiscount * taxRate) / 100).toFixed(2));
  const finalTotal = Number((afterDiscount + deliveryCharge + taxInr).toFixed(2));

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    try {
      const res = await apiRequest('/api/coupons/validate', {
        method: 'POST',
        body: { code: couponInput.trim(), subtotal },
      });
      setAppliedCoupon(res);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || 'Invalid coupon code.');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          ...form,
          coupon_code: appliedCoupon?.code || null,
          order_channel: 'website',
          items: items.map((it) => ({
            product_id: it.product_id,
            variant_id: it.variant_id || null,
            product_name: it.name,
            selected_color: it.selected_color,
            quantity: it.quantity,
            custom_note: it.custom_note,
          })),
        },
      });

      const { order, razorpayOrder, upiPayment, whatsappNotification } = res;

      // If Razorpay online gateway is selected & configured, open Razorpay Checkout
      if (form.payment_method === 'razorpay' && razorpayOrder) {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          await clearCart();
          navigate(`/order-confirmation/${order.order_number}`, {
            state: {
              order,
              upiPayment,
              whatsappNotification,
              paymentNotice:
                'Razorpay checkout script could not load. Please complete payment using the UPI QR below.',
            },
          });
          return;
        }

        const rzp = new window.Razorpay({
          key: razorpayOrder.keyId,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: storeConfig.brandName || "Vati's Crochet Corner",
          description: `Order ${order.order_number}`,
          order_id: razorpayOrder.id,
          prefill: {
            name: form.customer_name,
            email: form.customer_email || undefined,
            contact: form.customer_phone,
          },
          theme: { color: '#76529C' },
          handler: async (response) => {
            try {
              const verifyRes = await apiRequest('/api/payments/razorpay/verify', {
                method: 'POST',
                body: {
                  order_number: order.order_number,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
              await clearCart();
              navigate(`/order-confirmation/${order.order_number}`, {
                state: {
                  order: verifyRes.order,
                  upiPayment,
                  whatsappNotification,
                  paymentSuccess: true,
                },
              });
            } catch (verifyErr) {
              await clearCart();
              navigate(`/order-confirmation/${order.order_number}`, {
                state: {
                  order: { ...order, payment_status: 'Failed' },
                  upiPayment,
                  whatsappNotification,
                  paymentFailedMessage: verifyErr.message || 'Payment verification failed.',
                },
              });
            }
          },
          modal: {
            ondismiss: async () => {
              await apiRequest('/api/payments/razorpay/failed', {
                method: 'POST',
                body: {
                  order_number: order.order_number,
                  phone: form.customer_phone,
                  reason: 'Payment window closed before completion.',
                },
              }).catch(() => {});
              await clearCart();
              navigate(`/order-confirmation/${order.order_number}`, {
                state: {
                  order: { ...order, payment_status: 'Failed' },
                  upiPayment,
                  whatsappNotification,
                  paymentFailedMessage:
                    'Online payment was cancelled before completion. Your order is in Pending Payment status — complete payment via UPI QR below to confirm it.',
                },
              });
            },
          },
        });

        rzp.on('payment.failed', async (resp) => {
          const reason = resp?.error?.description || 'Online payment failed.';
          await apiRequest('/api/payments/razorpay/failed', {
            method: 'POST',
            body: {
              order_number: order.order_number,
              phone: form.customer_phone,
              reason,
            },
          }).catch(() => {});
          await clearCart();
          navigate(`/order-confirmation/${order.order_number}`, {
            state: {
              order: { ...order, payment_status: 'Failed' },
              upiPayment,
              whatsappNotification,
              paymentFailedMessage: reason,
            },
          });
        });

        rzp.open();
        setSubmitting(false);
        return;
      }

      await clearCart();
      navigate(`/order-confirmation/${order.order_number}`, {
        state: { order, upiPayment, whatsappNotification },
      });
    } catch (err) {
      setError(err.message || 'Please check your delivery details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Guest Checkout" noIndex />
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          No Account Needed •{' '}
          {paymentSettings.codEnabled ? 'Prepaid & COD Available' : 'Prepaid Online Orders Only'}
        </span>
        <h1 className="font-display text-4xl font-bold text-[#39313F]">Guest Checkout</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-7 sm:p-8 shadow-card space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#39313F]">
            Customer &amp; Delivery Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                Customer Full Name *
              </label>
              <input
                required
                type="text"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Your full name"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                WhatsApp / Mobile Number *
              </label>
              <input
                required
                type="tel"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                placeholder="10-digit mobile number"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={form.customer_email}
              onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
              placeholder="Optional for order updates"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
              Complete Delivery Address *
            </label>
            <textarea
              required
              rows={3}
              value={form.shipping_address}
              onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
              placeholder="House/Flat No., Building, Street, Locality"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                Landmark (Optional)
              </label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                placeholder="Near park, temple, metro..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">City *</label>
              <input
                required
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">State *</label>
              <input
                required
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">Pincode *</label>
              <input
                required
                type="text"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
          </div>

          {/* Dynamic Payment Options Driven Strictly by MySQL Payment Settings */}
          <div className="space-y-3 pt-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#39313F]">
              Select Payment Method
            </label>

            {paymentSettings.onlinePaymentEnabled && paymentSettings.razorpayConfigured && (
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-[#E6D9F5] bg-[#FAF6FF] cursor-pointer">
                <input
                  type="radio"
                  name="payment_method"
                  value="razorpay"
                  checked={form.payment_method === 'razorpay'}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="accent-[#76529C] mt-1"
                />
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-sm text-[#39313F] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#76529C]" />
                    Online Payment (Razorpay — UPI, Cards, Netbanking)
                  </p>
                  <p className="text-[#6E6278]">
                    Instant server-verified payment. Your order is confirmed automatically upon success.
                  </p>
                </div>
              </label>
            )}

            {(paymentSettings.upiQrEnabled || paymentSettings.onlinePaymentEnabled) && (
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-[#E6D9F5] bg-[#FAF6FF] cursor-pointer">
                <input
                  type="radio"
                  name="payment_method"
                  value="upi"
                  checked={form.payment_method === 'upi'}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="accent-[#76529C] mt-1"
                />
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-sm text-[#39313F] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#76529C]" />
                    Direct UPI QR Payment
                  </p>
                  <p className="text-[#6E6278]">
                    Scan the unique order QR code using GPay, PhonePe, Paytm, or BHIM and submit your UTR.
                  </p>
                </div>
              </label>
            )}

            {/* COD ONLY appears when explicitly enabled by Admin in MySQL business_settings */}
            {paymentSettings.codEnabled && (
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-[#E6D9F5] bg-[#FAF6FF] cursor-pointer">
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={form.payment_method === 'cod'}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="accent-[#76529C] mt-1"
                />
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-sm text-[#39313F] flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-[#76529C]" />
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-[#6E6278]">Pay in cash when your handmade order arrives.</p>
                </div>
              </label>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
              Order / Gift Notes (Optional)
            </label>
            <input
              type="text"
              value={form.customer_notes}
              onChange={(e) => setForm({ ...form, customer_notes: e.target.value })}
              placeholder="Gift wrap message or delivery instructions"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
            />
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white rounded-3xl border border-[#E6D9F5] p-7 shadow-card space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#39313F]">Order Summary</h2>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#39313F]">
                    {item.name} × {item.quantity}
                  </p>
                  <p className="text-xs text-[#6E6278]">Colour: {item.selected_color}</p>
                </div>
                <span className="font-semibold text-[#39313F]">
                  {formatINR(item.price_inr * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E6D9F5] pt-4">
            <label className="block text-xs font-semibold text-[#39313F] mb-2">
              Have a Discount Coupon?
            </label>
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discount_inr)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput('');
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-[#F4EEFB] hover:bg-[#E6D9F5] text-[#76529C] text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
            )}
            {couponError && <p className="text-xs text-rose-600 mt-1.5">{couponError}</p>}
          </div>

          <div className="border-t border-[#E6D9F5] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#6E6278]">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountInr > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatINR(discountInr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6E6278]">
              <span>Shipping</span>
              <span>{deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}</span>
            </div>
            {taxInr > 0 && (
              <div className="flex justify-between text-[#6E6278]">
                <span>Tax ({taxRate}%)</span>
                <span>{formatINR(taxInr)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-[#39313F] pt-2 border-t border-[#E6D9F5]">
              <span>Total Payable</span>
              <span className="text-[#76529C]">{formatINR(finalTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-50 text-white text-sm font-semibold shadow-lavender transition-colors"
          >
            <QrCode className="w-4 h-4" />
            {submitting
              ? 'Processing...'
              : form.payment_method === 'razorpay'
                ? `Pay ${formatINR(finalTotal)} Online`
                : form.payment_method === 'cod'
                  ? `Place COD Order (${formatINR(finalTotal)})`
                  : `Proceed to Pay ${formatINR(finalTotal)} via UPI`}
          </button>

          <p className="text-[11px] text-[#6E6278] flex items-center gap-1.5 justify-center">
            <ShieldCheck className="w-4 h-4 text-[#76529C]" />
            Orders are verified &amp; protected server-side.
          </p>
        </aside>
      </form>
    </div>
  );
}
