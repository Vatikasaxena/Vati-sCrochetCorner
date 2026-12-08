import { useState } from 'react';
import {
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Youtube,
  Facebook,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { buildWhatsAppLink } from '../utils/constants';
import { useStore } from '../context/StoreContext';
import SEO from '../components/SEO';

export default function ContactPage() {
  const { config } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    inquiry_type: 'custom_order',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest('/api/messages', {
        method: 'POST',
        body: form,
      });
      setSuccess(res.message || 'Your message has been sent!');
      setForm({
        name: '',
        email: '',
        phone: '',
        inquiry_type: 'custom_order',
        subject: '',
        message: '',
      });
    } catch (err) {
      setError(err.message || 'Could not submit your enquiry. Please try WhatsApp!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO
        title="Contact Us & Custom Orders"
        description="Contact Vati's Crochet Corner by phone, email, WhatsApp, Instagram, YouTube, or Facebook for handmade crochet orders and customisations."
      />

      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          We&apos;d Love to Hear From You
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#39313F] mt-1">
          Contact Vati&apos;s Crochet Corner
        </h1>
        <p className="text-sm sm:text-base text-[#6E6278] mt-2">
          Questions about custom colours, gift hampers, bulk favours, or an existing order? Reach
          out anytime!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Direct Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl lavender-band-gradient border border-[#E6D9F5] p-7 shadow-card space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#39313F]">Direct Channels</h2>

            <a
              href={`tel:${config.phone}`}
              className="flex items-center gap-4 p-4 rounded-2xl bg-white/90 border border-[#E6D9F5] hover:border-[#76529C] transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#F4EEFB] text-[#76529C] flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6E6278]">Phone</p>
                <p className="font-semibold text-[#39313F]">+91 {config.phone}</p>
              </div>
            </a>

            <a
              href={`mailto:${config.email}`}
              className="flex items-center gap-4 p-4 rounded-2xl bg-white/90 border border-[#E6D9F5] hover:border-[#76529C] transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#F4EEFB] text-[#76529C] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6E6278]">Email</p>
                <p className="font-semibold text-[#39313F]">{config.email}</p>
              </div>
            </a>

            <a
              href={buildWhatsAppLink(undefined, config.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold text-sm shadow-soft transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Chat &amp; Order on WhatsApp
            </a>
          </div>

          {/* Social Links */}
          <div className="rounded-3xl bg-white border border-[#E6D9F5] p-7 shadow-soft">
            <h3 className="font-display text-2xl font-bold text-[#39313F] mb-4">
              Follow Our Crochet Studio
            </h3>
            <div className="space-y-3">
              <a
                href={config.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF6FF] hover:bg-[#E6D9F5]/60 border border-[#E6D9F5] transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#39313F]">
                  <Instagram className="w-5 h-5 text-[#76529C]" /> Instagram (@glamour_grind2707)
                </span>
                <span className="text-xs text-[#76529C] font-semibold">Open →</span>
              </a>

              <a
                href={config.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF6FF] hover:bg-[#E6D9F5]/60 border border-[#E6D9F5] transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#39313F]">
                  <Youtube className="w-5 h-5 text-[#76529C]" /> YouTube (@glamour_grind27)
                </span>
                <span className="text-xs text-[#76529C] font-semibold">Open →</span>
              </a>

              <a
                href={config.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF6FF] hover:bg-[#E6D9F5]/60 border border-[#E6D9F5] transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#39313F]">
                  <Facebook className="w-5 h-5 text-[#76529C]" /> Facebook Page
                </span>
                <span className="text-xs text-[#76529C] font-semibold">Open →</span>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6D9F5] p-7 sm:p-9 shadow-card">
          <h2 className="font-display text-3xl font-bold text-[#39313F] mb-2">
            Send an Enquiry or Custom Request
          </h2>
          <p className="text-sm text-[#6E6278] mb-6">
            Share the colours, items, or occasion you have in mind and we&apos;ll reply promptly.
          </p>

          {success && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                  Enquiry Type
                </label>
                <select
                  value={form.inquiry_type}
                  onChange={(e) => setForm({ ...form, inquiry_type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
                >
                  <option value="custom_order">Custom Order / Colours</option>
                  <option value="bulk_gift">Bulk / Return Gifts</option>
                  <option value="general">General Question</option>
                  <option value="order_support">Order Support</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                Subject *
              </label>
              <input
                required
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Custom Lavender Scrunchie & Keychain Gift Set"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what you'd like crafted, preferred shades, or quantity..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-50 text-white font-semibold text-sm shadow-lavender transition-colors"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
