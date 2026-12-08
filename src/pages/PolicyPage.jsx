import { useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import SEO from '../components/SEO';

const POLICY_MAP = {
  'return-policy': { title: 'Return Policy', field: 'returnPolicy' },
  'refund-policy': { title: 'Refund Policy', field: 'refundPolicy' },
  'privacy-policy': { title: 'Privacy Policy', field: 'privacyPolicy' },
  terms: { title: 'Terms & Conditions', field: 'termsConditions' },
};

export default function PolicyPage() {
  const { policySlug } = useParams();
  const { config } = useStore();
  const meta = POLICY_MAP[policySlug] || POLICY_MAP['return-policy'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SEO title={meta.title} />
      <div className="bg-white rounded-3xl border border-[#E6D9F5] p-8 sm:p-10 shadow-card space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          {config.brandName}
        </span>
        <h1 className="font-display text-4xl font-bold text-[#39313F]">{meta.title}</h1>
        <p className="text-sm sm:text-base text-[#6E6278] leading-relaxed whitespace-pre-line">
          {config.policies?.[meta.field] ||
            'Please contact us on WhatsApp or email for detailed boutique policy assistance.'}
        </p>

        {policySlug === 'privacy-policy' && config.policies?.termsConditions && (
          <div className="pt-6 border-t border-[#E6D9F5] space-y-2">
            <h2 className="font-display text-2xl font-bold text-[#39313F]">
              Terms &amp; Conditions
            </h2>
            <p className="text-sm sm:text-base text-[#6E6278] leading-relaxed whitespace-pre-line">
              {config.policies.termsConditions}
            </p>
          </div>
        )}

        {policySlug === 'return-policy' && config.policies?.refundPolicy && (
          <div className="pt-6 border-t border-[#E6D9F5] space-y-2">
            <h2 className="font-display text-2xl font-bold text-[#39313F]">Refund Policy</h2>
            <p className="text-sm sm:text-base text-[#6E6278] leading-relaxed whitespace-pre-line">
              {config.policies.refundPolicy}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
