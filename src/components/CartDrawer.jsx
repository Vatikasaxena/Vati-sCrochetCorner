import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR, resolveImageUrl, buildWhatsAppLink, buildCartWhatsAppMessage } from '../utils/constants';
import { ProductPhotoPlaceholder } from './FloralDecorations';

export default function CartDrawer() {
  const {
    items,
    cartError,
    setCartError,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryCharge,
    total,
    freeShippingRemaining,
  } = useCart();
  const { config } = useStore();

  if (!drawerOpen) return null;

  const whatsappCartUrl = buildWhatsAppLink(
    buildCartWhatsAppMessage({ items, subtotal, deliveryCharge, total }),
    config.whatsappNumber
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#39313F]/35 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-[#FFFBFF] h-full shadow-2xl border-l border-[#E6D9F5] flex flex-col animate-fade-up">
        <div className="px-6 py-4 border-b border-[#E6D9F5] flex items-center justify-between bg-[#FAF6FF]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#76529C]" />
            <h2 className="font-display text-2xl font-bold text-[#39313F]">Your Crochet Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="p-2 rounded-full hover:bg-[#E6D9F5] text-[#39313F]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cartError && (
          <div className="px-5 py-2.5 bg-rose-50 text-rose-700 text-xs flex justify-between items-center border-b border-rose-200">
            <span>{cartError}</span>
            <button type="button" onClick={() => setCartError('')} className="font-bold ml-2">
              ×
            </button>
          </div>
        )}

        {items.length > 0 && (
          <div className="px-6 py-2.5 bg-[#F4EEFB] text-xs text-[#76529C] font-medium border-b border-[#E6D9F5]">
            {deliveryCharge === 0
              ? 'Yay! Your order qualifies for FREE delivery across India.'
              : freeShippingRemaining > 0
                ? `Add ${formatINR(freeShippingRemaining)} more for FREE delivery!`
                : config?.shippingMode === 'percentage'
                  ? `Shipping (${config?.shippingRatePercent || 10}% of item value) applies at checkout.`
                  : `Standard shipping fee of ${formatINR(deliveryCharge)} applies.`}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F4EEFB] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#76529C]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#39313F]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#6E6278] mt-1 mb-6">
                Explore handmade crochet keychains, scrunchies, and floral hair accessories.
              </p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#76529C] text-white text-sm font-semibold"
              >
                Browse Shop <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const imgUrl = resolveImageUrl(item.image_url);
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 p-3 rounded-2xl bg-white border border-[#E6D9F5] shadow-soft"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <ProductPhotoPlaceholder name={item.name} compact />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="font-semibold text-sm text-[#39313F] hover:text-[#76529C] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#6E6278] mt-0.5">
                      Colour: {item.selected_color || 'Standard'}
                    </p>
                    {item.custom_note && (
                      <p className="text-[11px] text-[#76529C] mt-0.5 line-clamp-1">
                        Note: {item.custom_note}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E6D9F5] rounded-full bg-[#FAF6FF]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 text-[#76529C] hover:bg-[#E6D9F5] rounded-l-full"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 text-[#76529C] hover:bg-[#E6D9F5] rounded-r-full"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#39313F]">
                          {formatINR(item.price_inr * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label="Remove item"
                          className="p-1 text-[#8D7F99] hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E6D9F5] bg-[#FAF6FF] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6E6278]">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E6278]">
                <span>Shipping</span>
                <span>{deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#39313F] pt-1.5 border-t border-[#E6D9F5]">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="text-center py-2.5 rounded-full border border-[#B69AD8] text-[#76529C] text-xs font-semibold hover:bg-[#E6D9F5]/50"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="text-center py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-xs font-semibold"
              >
                Checkout
              </Link>
            </div>

            <a
              href={whatsappCartUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
