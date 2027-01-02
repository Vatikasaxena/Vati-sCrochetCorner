import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SEO from '../../components/SEO';
import { LavenderSprig } from '../../components/FloralDecorations';

export default function AdminLoginPage() {
  const { isAdminAuthenticated, loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdminAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await loginAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 lavender-hero-gradient">
      <SEO title="Admin Login" noIndex />

      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E6D9F5] shadow-lavender p-8 space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F4EEFB] flex items-center justify-center mb-3">
            <LavenderSprig className="w-8 h-8 text-[#76529C]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#39313F]">
            Boutique Admin Portal
          </h1>
          <p className="text-xs text-[#6E6278] mt-1">
            Sign in to manage products, upload real crochet photos, orders &amp; enquiries.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#76529C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="saxenavati@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#39313F] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#76529C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-50 text-white text-sm font-semibold shadow-soft transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
