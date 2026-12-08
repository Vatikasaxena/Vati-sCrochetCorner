import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  Instagram,
  Youtube,
  Facebook,
  Sparkles,
  PackageSearch,
} from 'lucide-react';
import { resolveImageUrl } from '../utils/constants';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { LavenderSprig } from './FloralDecorations';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Custom Orders', to: '/shop/custom-orders' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { itemCount, setDrawerOpen } = useCart();
  const { config } = useStore();
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBFF]/92 backdrop-blur-md border-b border-[#E6D9F5]">
      {/* Top Announcement & Social Strip */}
      <div className="bg-gradient-to-r from-[#76529C] via-[#8E69B8] to-[#76529C] text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-medium tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-[#E6D9F5] flex-shrink-0" />
            <span>{config.announcementText || config.tagline}</span>
          </p>
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={config.social.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="hover:text-[#E6D9F5] transition-colors flex items-center gap-1"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Instagram</span>
            </a>
            <a
              href={config.social.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="hover:text-[#E6D9F5] transition-colors flex items-center gap-1"
            >
              <Youtube className="w-3.5 h-3.5" />
              <span className="hidden md:inline">YouTube</span>
            </a>
            <a
              href={config.social.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="hover:text-[#E6D9F5] transition-colors flex items-center gap-1"
            >
              <Facebook className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Facebook</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E6D9F5] to-[#B69AD8] flex items-center justify-center shadow-soft overflow-hidden group-hover:scale-105 transition-transform">
            {config.logoUrl ? (
              <img src={resolveImageUrl(config.logoUrl)} alt={config.brandName} className="w-full h-full object-cover" />
            ) : (
              <LavenderSprig className="w-6 h-6 text-[#76529C]" />
            )}
          </div>
          <div>
            <span className="block font-display text-xl sm:text-2xl font-bold tracking-tight text-[#39313F] leading-none">
              {config.brandName}
            </span>
            <span className="hidden sm:block text-[11px] text-[#76529C] font-medium tracking-wider uppercase mt-0.5">
              Handmade Boutique
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors relative py-1 ${
                  isActive
                    ? 'text-[#76529C] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#76529C] after:rounded-full'
                    : 'text-[#39313F] hover:text-[#76529C]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/track-order"
            aria-label="Track order"
            className="hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3 py-2 rounded-full bg-[#FAF6FF] text-[#76529C] text-xs font-semibold border border-[#E6D9F5]"
          >
            <PackageSearch className="w-4 h-4" />
            Track
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="p-2.5 rounded-full text-[#39313F] hover:bg-[#F4EEFB] hover:text-[#76529C] transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open shopping cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F4EEFB] hover:bg-[#E6D9F5] text-[#76529C] font-semibold text-sm transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs rounded-full bg-[#76529C] text-white">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-xl text-[#39313F] hover:bg-[#F4EEFB]"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E6D9F5] bg-[#FAF6FF] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search crochet keychains, scrunchies, floral clips..."
              className="flex-1 px-4 py-2.5 rounded-full border border-[#B69AD8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#76529C]"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-sm font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6D9F5] bg-[#FFFBFF] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-[#E6D9F5] text-[#76529C]' : 'text-[#39313F] hover:bg-[#F4EEFB]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#E6D9F5] flex items-center gap-4 px-3">
            <a href={config.social.instagram} target="_blank" rel="noreferrer" className="text-[#76529C]">
              <Instagram className="w-5 h-5" />
            </a>
            <a href={config.social.youtube} target="_blank" rel="noreferrer" className="text-[#76529C]">
              <Youtube className="w-5 h-5" />
            </a>
            <a href={config.social.facebook} target="_blank" rel="noreferrer" className="text-[#76529C]">
              <Facebook className="w-5 h-5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
