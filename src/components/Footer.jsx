import { Link } from 'react-router-dom';
import {
  Instagram,
  Youtube,
  Facebook,
  Phone,
  Mail,
  MessageCircle,
  Heart,
} from 'lucide-react';
import { buildWhatsAppLink } from '../utils/constants';
import { useStore } from '../context/StoreContext';
import { LavenderSprig } from './FloralDecorations';

export default function Footer() {
  const { config } = useStore();

  return (
    <footer className="bg-gradient-to-b from-[#F8F2FD] to-[#EDE2F8] border-t border-[#E6D9F5] text-[#39313F] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-white border border-[#E6D9F5] flex items-center justify-center shadow-soft">
              <LavenderSprig className="w-6 h-6 text-[#76529C]" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-[#39313F]">
                {config.brandName}
              </h3>
            </div>
          </div>
          <p className="text-sm text-[#6E6278] leading-relaxed mb-4">
            {config.tagline} A small handmade crochet boutique crafting delicate keychains,
            scrunchies, hair accessories, rubber bands, and custom gifts in signature pastel lavender tones.
          </p>
          <div className="flex items-center gap-2.5">
            <a
              href={config.social.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-white border border-[#E6D9F5] flex items-center justify-center text-[#76529C] hover:bg-[#76529C] hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={config.social.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-full bg-white border border-[#E6D9F5] flex items-center justify-center text-[#76529C] hover:bg-[#76529C] hover:text-white transition-colors"
            >
              <Youtube className="w-4 h-4" />
            </a>
            <a
              href={config.social.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-white border border-[#E6D9F5] flex items-center justify-center text-[#76529C] hover:bg-[#76529C] hover:text-white transition-colors"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href={buildWhatsAppLink(undefined, config.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="w-9 h-9 rounded-full bg-white border border-[#E6D9F5] flex items-center justify-center text-[#76529C] hover:bg-[#76529C] hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Shop Categories */}
        <div>
          <h4 className="font-display text-xl font-semibold text-[#39313F] mb-4">Collections</h4>
          <ul className="space-y-2.5 text-sm text-[#6E6278]">
            <li><Link to="/shop/crochet-keychains" className="hover:text-[#76529C]">Crochet Keychains</Link></li>
            <li><Link to="/shop/handmade-scrunchies" className="hover:text-[#76529C]">Handmade Scrunchies</Link></li>
            <li><Link to="/shop/crochet-hair-accessories" className="hover:text-[#76529C]">Crochet Hair Accessories</Link></li>
            <li><Link to="/shop/rubber-bands-hair-ties" className="hover:text-[#76529C]">Rubber Bands / Hair Ties</Link></li>
            <li><Link to="/shop/handmade-gifts" className="hover:text-[#76529C]">Handmade Gifts</Link></li>
            <li><Link to="/shop/custom-orders" className="hover:text-[#76529C]">Custom Orders</Link></li>
          </ul>
        </div>

        {/* Quick Links & Policies */}
        <div>
          <h4 className="font-display text-xl font-semibold text-[#39313F] mb-4">Boutique &amp; Policies</h4>
          <ul className="space-y-2.5 text-sm text-[#6E6278]">
            <li><Link to="/track-order" className="hover:text-[#76529C] font-medium text-[#76529C]">Track My Order</Link></li>
            <li><Link to="/about" className="hover:text-[#76529C]">Our Story (About Us)</Link></li>
            <li><Link to="/contact" className="hover:text-[#76529C]">Contact &amp; Enquiries</Link></li>
            <li><Link to="/policy/return-policy" className="hover:text-[#76529C]">Return &amp; Refund Policy</Link></li>
            <li><Link to="/policy/privacy-policy" className="hover:text-[#76529C]">Privacy Policy &amp; Terms</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="font-display text-xl font-semibold text-[#39313F] mb-4">Get in Touch</h4>
          <ul className="space-y-3 text-sm text-[#6E6278]">
            <li>
              <a href={`tel:${config.social.phone}`} className="flex items-center gap-2.5 hover:text-[#76529C]">
                <Phone className="w-4 h-4 text-[#76529C]" />
                <span>+91 {config.social.phone}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${config.social.email}`} className="flex items-center gap-2.5 hover:text-[#76529C]">
                <Mail className="w-4 h-4 text-[#76529C]" />
                <span>{config.social.email}</span>
              </a>
            </li>
            <li className="pt-1">
              <a
                href={buildWhatsAppLink(undefined, config.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white font-medium text-xs transition-colors shadow-soft"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#DFCFF3] py-5 px-4 text-center text-xs text-[#6E6278]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} {config.brandName}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-[#76529C] fill-[#B69AD8]" /> in India
          </p>
        </div>
      </div>
    </footer>
  );
}
