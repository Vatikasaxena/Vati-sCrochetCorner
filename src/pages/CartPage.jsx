import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  resolveImageUrl,
  buildWhatsAppLink,
  buildCartWhatsAppMessage,
} from '../utils/constants';
import SEO from '../components/SEO';
import { ProductPhotoPlaceholder } from '../components/FloralDecorations';

export default function CartPage() {
  const {
    items,
    cartError,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryCharge,
    estimatedTax,
    total,
    freeShippingRemaining,
  } = useCart();
  const { config } = useStore();

  const whatsappUrl = buildWhatsAppLink(
    buildCartWhatsAppMessage({ items, subtotal, deliveryCharge, total }),
    config.whatsappNumber
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Shopping Cart" noIndex />
      <h1 className="font-display text-4xl font-bold text-[#39313F] mb-8">Your Shopping Cart</h1>

      {cartError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {cartError}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-14 text-center shadow-card">
          <ShoppingBag className="w-12 h-12 text-[#B69AD8] mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-[#39313F]">
            Your cart is currently empty
          </h2>
          <p className="text-sm text-[#6E6278] mt-1 mb-6">
            Add handmade crochet keychains, scrunchies, hair accessories, or gift hampers to begin.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#76529C] text-white text-sm font-semibold"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const imgUrl = resolveImageUrl(item.image_url);
              return (
                <div
                  key={item.key}
                  className="bg-white rounded-3xl border border-[#E6D9F5] p-5 shadow-soft flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                >
                  <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border border-[#E6D9F5]">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <ProductPhotoPlaceholder name={item.name} compact />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-display text-2xl font-bold text-[#39313F] hover:text-[#76529C]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#6E6278] mt-1">
                      Colour: <strong className="text-[#39313F]">{item.selected_color}</strong>
                      {item.size_label ? ` • Size: ${item.size_label}` : ''}
                    </p>
                    {item.custom_note && (
                      <p className="text-xs text-[#76529C] mt-1">Custom Note: {item.custom_note}</p>
                    )}
                    <p className="text-sm font-semibold text-[#76529C] mt-2">
                      {formatINR(item.price_inr)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="inline-flex items-center border border-[#E6D9F5] rounded-full bg-[#FAF6FF]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-[#76529C]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-[#76529C]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-bold text-base text-[#39313F] min-w-[72px] text-right">
                      {formatINR(item.price_inr * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                      className="p-2 rounded-full text-[#8D7F99] hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#E6D9F5] p-7 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#39313F]">Order Summary</h2>

            <div className="p-3 rounded-2xl bg-[#F4EEFB] text-xs font-medium text-[#76529C]">
              {deliveryCharge === 0
                ? 'Your order qualifies for FREE shipping!'
                : freeShippingRemaining > 0
                  ? `Add ${formatINR(freeShippingRemaining)} more to unlock free delivery.`
                  : config?.shippingMode === 'percentage'
                    ? `Shipping (${config?.shippingRatePercent || 10}% of order value) is included above.`
                    : `Standard shipping fee of ${formatINR(deliveryCharge)} applies.`}
            </div>

            <div className="space-y-2.5 text-sm border-b border-[#E6D9F5] pb-4">
              <div className="flex justify-between text-[#6E6278]">
                <span>Subtotal</span>
                <span className="font-medium text-[#39313F]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E6278]">
                <span>Shipping</span>
                <span className="font-medium text-[#39313F]">
                  {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                </span>
              </div>
              {estimatedTax > 0 && (
                <div className="flex justify-between text-[#6E6278]">
                  <span>Estimated Tax</span>
                  <span className="font-medium text-[#39313F]">{formatINR(estimatedTax)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between text-lg font-bold text-[#39313F]">
              <span>Total Amount</span>
              <span className="text-[#76529C]">{formatINR(total)}</span>
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-sm font-semibold shadow-lavender transition-colors"
            >
              Guest Checkout (No Login) <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire via WhatsApp
            </a>
          </aside>
        </div>
      )}
    </div>
  );
}
