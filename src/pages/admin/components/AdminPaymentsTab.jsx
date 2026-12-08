import { useState } from 'react';
import {
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../../../utils/api';
import { formatINR } from '../../../utils/constants';

export default function AdminPaymentsTab({
  settings,
  setSettings,
  payments,
  token,
  onRefresh,
  onSettingsSaved,
  onNotice,
  onError,
}) {
  const [subView, setSubView] = useState('transactions'); // transactions | failed | settings
  const [methodFilter, setMethodFilter] = useState('all');
  const [secretInput, setSecretInput] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundNote, setRefundNote] = useState('');

  const handleSavePaymentSettings = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        online_payment_enabled: Boolean(settings.online_payment_enabled),
        cod_enabled: Boolean(settings.cod_enabled),
        upi_qr_enabled: Boolean(settings.upi_qr_enabled),
        payment_gateway: settings.payment_gateway || 'razorpay',
        razorpay_key_id: settings.razorpay_key_id || null,
        upi_id: settings.upi_id,
        upi_payee_name: settings.upi_payee_name,
      };
      if (secretInput.trim()) {
        payload.razorpay_key_secret = secretInput.trim();
      }
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        token,
        body: payload,
      });
      setSecretInput('');
      onNotice('Payment configuration saved to MySQL!');
      await onSettingsSaved();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleIssueRefund = async (e) => {
    e.preventDefault();
    if (!refundTarget) return;
    try {
      await apiRequest(`/api/admin/payments/${refundTarget.id}/refund`, {
        method: 'POST',
        token,
        body: {
          amount_inr: refundTarget.amount_inr,
          note: refundNote || 'Refund issued from Payment Management',
        },
      });
      setRefundTarget(null);
      setRefundNote('');
      onNotice('Refund processed and recorded.');
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const failedPayments = payments.filter((p) => p.status === 'Failed');
  const displayedPayments = (subView === 'failed' ? failedPayments : payments).filter((p) =>
    methodFilter === 'all' ? true : p.method === methodFilter
  );

  return (
    <div className="space-y-6">
      {/* Live Mode Status Banner */}
      <div className="rounded-3xl bg-white border border-[#E6D9F5] p-5 shadow-soft flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F4EEFB] text-[#76529C] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#76529C]">
              Active Checkout Mode
            </p>
            <p className="font-display text-2xl font-bold text-[#39313F]">
              {settings?.cod_enabled
                ? 'Prepaid Online + Cash on Delivery (COD)'
                : 'PREPAID ONLY — Cash on Delivery Disabled'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubView('transactions')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              subView === 'transactions'
                ? 'bg-[#76529C] text-white'
                : 'bg-[#FAF6FF] text-[#39313F] border border-[#E6D9F5]'
            }`}
          >
            All Transactions ({payments.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('failed')}
            className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
              subView === 'failed'
                ? 'bg-rose-600 text-white'
                : 'bg-[#FAF6FF] text-rose-700 border border-rose-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Failed Payments ({failedPayments.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('settings')}
            className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
              subView === 'settings'
                ? 'bg-[#76529C] text-white'
                : 'bg-[#FAF6FF] text-[#76529C] border border-[#E6D9F5]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" /> Gateway &amp; COD Settings
          </button>
        </div>
      </div>

      {/* Sub-view 1 & 2: Transactions & Failed Payments + Refund Action */}
      {subView !== 'settings' && (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold">
              {subView === 'failed' ? 'Failed Payment Attempts' : 'Payment Transaction History'}
            </h2>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs font-semibold"
            >
              <option value="all">All Methods</option>
              <option value="razorpay">Razorpay Online</option>
              <option value="upi">UPI QR (7983312467@ybl)</option>
              <option value="cod">Cash on Delivery (COD)</option>
            </select>
          </div>

          {displayedPayments.length === 0 ? (
            <p className="text-sm text-[#6E6278] text-center py-8">
              No payment transactions in this view.
            </p>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E6D9F5] text-[11px] uppercase text-[#6E6278]">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Ref / Payment ID</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Refund</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEFB]">
                {displayedPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-bold text-[#76529C]">
                      {p.order?.order_number || `#${p.order_id}`}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold">{p.order?.customer_name || '-'}</p>
                      <p className="text-xs text-[#6E6278]">{p.order?.customer_phone || ''}</p>
                    </td>
                    <td className="py-3 pr-4 uppercase text-xs font-semibold">{p.method}</td>
                    <td className="py-3 pr-4 text-xs text-[#6E6278]">
                      {p.gateway_payment_id || p.transaction_reference || p.order?.upi_utr || '-'}
                      {p.failure_reason && (
                        <span className="block text-rose-600 text-[11px]">{p.failure_reason}</span>
                      )}
                      {p.refund_id && (
                        <span className="block text-purple-700 text-[11px]">
                          Refund Ref: {p.refund_id}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-bold">{formatINR(p.amount_inr)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          p.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.status === 'Failed'
                              ? 'bg-rose-100 text-rose-700'
                              : p.status === 'Refunded'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {p.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => setRefundTarget(p)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-purple-300 text-[#76529C] hover:bg-[#F4EEFB] text-xs font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Issue Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Sub-view 3: Payment Gateway & COD Configuration */}
      {subView === 'settings' && settings && (
        <form
          onSubmit={handleSavePaymentSettings}
          className="bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-8 shadow-card space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-bold">
                Payment Gateway &amp; COD Configuration
              </h2>
              <p className="text-xs text-[#6E6278]">
                Changes take effect immediately on Checkout without redeploying.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#76529C] text-white text-xs font-semibold shadow-soft"
            >
              <Save className="w-4 h-4" /> Save Payment Settings
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.online_payment_enabled)}
                onChange={(e) =>
                  setSettings({ ...settings, online_payment_enabled: e.target.checked })
                }
                className="accent-[#76529C] mt-1"
              />
              <div className="text-xs">
                <p className="font-bold text-sm text-[#39313F]">Enable Online Payment</p>
                <p className="text-[#6E6278] mt-0.5">
                  Accept prepaid online payments via Razorpay / UPI.
                </p>
              </div>
            </label>

            <label className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.upi_qr_enabled)}
                onChange={(e) => setSettings({ ...settings, upi_qr_enabled: e.target.checked })}
                className="accent-[#76529C] mt-1"
              />
              <div className="text-xs">
                <p className="font-bold text-sm text-[#39313F]">Enable Direct UPI QR</p>
                <p className="text-[#6E6278] mt-0.5">
                  Generate unique order QR codes paying to {settings.upi_id}.
                </p>
              </div>
            </label>

            <label className="p-4 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5] flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.cod_enabled)}
                onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.checked })}
                className="accent-[#76529C] mt-1"
              />
              <div className="text-xs">
                <p className="font-bold text-sm text-[#39313F]">Enable Cash on Delivery (COD)</p>
                <p className="text-[#6E6278] mt-0.5">
                  Disabled by default (Prepaid Only). Turn ON anytime to allow COD at checkout.
                </p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-t border-[#E6D9F5] pt-5">
            <div>
              <label className="block font-semibold mb-1">Active Payment Gateway</label>
              <select
                value={settings.payment_gateway || 'razorpay'}
                onChange={(e) => setSettings({ ...settings, payment_gateway: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
              >
                <option value="razorpay">Razorpay (UPI, Cards, Netbanking, Wallets)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Direct UPI ID</label>
              <input
                type="text"
                value={settings.upi_id || ''}
                onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Razorpay Key ID</label>
              <input
                type="text"
                value={settings.razorpay_key_id || ''}
                onChange={(e) => setSettings({ ...settings, razorpay_key_id: e.target.value })}
                placeholder="rzp_live_... or rzp_test_..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">
                Razorpay Key Secret{' '}
                {settings.has_razorpay_secret && (
                  <span className="text-emerald-700 font-semibold ml-1 inline-flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Configured
                  </span>
                )}
              </label>
              <input
                type="password"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder={
                  settings.has_razorpay_secret
                    ? 'Leave blank to keep existing secret'
                    : 'Enter Razorpay Key Secret'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF]"
              />
            </div>
          </div>
        </form>
      )}

      {/* Refund Confirmation Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 bg-[#39313F]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleIssueRefund}
            className="bg-white rounded-3xl border border-[#E6D9F5] max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-display text-2xl font-bold text-[#39313F]">
              Issue Refund ({refundTarget.order?.order_number})
            </h3>
            <p className="text-xs text-[#6E6278]">
              Refund Amount: <strong className="text-[#76529C]">{formatINR(refundTarget.amount_inr)}</strong>
            </p>
            <input
              type="text"
              value={refundNote}
              onChange={(e) => setRefundNote(e.target.value)}
              placeholder="Reason for refund (e.g. Customer return approved)"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="px-4 py-2 rounded-full border border-[#E6D9F5] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
              >
                Confirm Refund
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
