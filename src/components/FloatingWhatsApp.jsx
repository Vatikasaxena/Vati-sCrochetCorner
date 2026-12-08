import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../utils/constants';
import { useStore } from '../context/StoreContext';

export default function FloatingWhatsApp() {
  const { config } = useStore();
  return (
    <a
      href={buildWhatsAppLink(undefined, config.whatsappNumber)}
      target="_blank"
      rel="noreferrer"
      aria-label="Order or chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <MessageCircle className="w-5 h-5 fill-white/20" />
      <span className="text-xs sm:text-sm font-semibold tracking-wide">
        Order on WhatsApp
      </span>
    </a>
  );
}
