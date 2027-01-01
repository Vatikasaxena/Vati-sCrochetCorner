import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  MessageCircle,
  ZoomIn,
  X,
  Plus,
  Minus,
  Sparkles,
  Ruler,
  Layers,
  HeartHandshake,
  ChevronLeft,
  Weight,
  Hash,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import {
  formatINR,
  resolveImageUrl,
  buildWhatsAppLink,
  buildProductWhatsAppMessage,
} from '../utils/constants';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { ProductPhotoPlaceholder } from '../components/FloralDecorations';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { config } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50, active: false });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImageIndex(0);
    setQuantity(1);
    setCustomNote('');
    apiRequest(`/api/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
        const firstVariant = res.product?.variants?.[0];
        setSelectedColor(firstVariant?.color_name || res.product?.primary_color || 'As Shown');
        setSelectedVariantId(firstVariant?.id || null);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-[520px] rounded-3xl bg-[#F4EEFB] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#39313F]">
          Product not found or currently unavailable
        </h1>
        <Link
          to="/shop"
          className="inline-block mt-4 px-6 py-3 rounded-full bg-[#76529C] text-white text-sm font-semibold"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const activeImage = images[activeImageIndex] || null;
  const activeImageUrl = activeImage ? resolveImageUrl(activeImage.image_url) : null;
  const frameClass =
    activeImage?.display_style === 'white-bg' ? 'studio-frame-white' : 'studio-frame-lavender';

  const activeVariant =
    product.variants?.find((v) => Number(v.id) === Number(selectedVariantId)) || null;
  const maxStock = activeVariant
    ? Math.max(
        0,
        Math.min(
          Number(product.stock_quantity || 0),
          Number(activeVariant.stock_quantity ?? product.stock_quantity ?? 0)
        )
      )
    : Math.max(0, Number(product.stock_quantity || 0));
  const inStock =
    product.is_available &&
    (!activeVariant || activeVariant.is_available !== false) &&
    maxStock > 0;
  const mrp = Number(product.mrp_inr || product.compare_at_price_inr || 0);
  const variantOverridePrice = Number(activeVariant?.price_override_inr || 0);
  const price = variantOverridePrice > 0 ? variantOverridePrice : Number(product.price_inr || 0);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const handleSelectVariant = (v) => {
    setSelectedColor(v.color_name);
    setSelectedVariantId(v.id);
    const vStock = Math.max(
      0,
      Math.min(Number(product.stock_quantity || 0), Number(v.stock_quantity ?? product.stock_quantity ?? 0))
    );
    if (vStock > 0) setQuantity((q) => Math.min(q, vStock));
    const linkedIdx = images.findIndex((img) => Number(img.variant_id) === Number(v.id));
    if (linkedIdx >= 0) {
      setActiveImageIndex(linkedIdx);
    } else if (v.image_url) {
      const urlIdx = images.findIndex((img) => img.image_url === v.image_url);
      if (urlIdx >= 0) setActiveImageIndex(urlIdx);
    }
  };

  const productUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappUrl = buildWhatsAppLink(
    buildProductWhatsAppMessage({
      name: product.name,
      priceInr: price,
      color: selectedColor,
      quantity,
      productUrl,
      customNote,
    }),
    config.whatsappNumber
  );

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y, active: true });
  };

  const productSpecs = [
    product.size_label && { icon: Sparkles, label: 'Size / Set', value: product.size_label },
    product.dimensions && { icon: Ruler, label: 'Dimensions', value: product.dimensions },
    Number(product.weight_grams) > 0 && {
      icon: Weight,
      label: 'Weight',
      value: `${product.weight_grams} g`,
    },
    product.material && { icon: Layers, label: 'Material', value: product.material },
    product.care_instructions && {
      icon: HeartHandshake,
      label: 'Care',
      value: product.care_instructions,
    },
  ].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SEO
        title={product.meta_title || product.name}
        description={product.meta_description || product.short_description}
        image={activeImageUrl || undefined}
        type="product"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          sku: product.sku,
          name: product.name,
          description: product.description,
          image: activeImageUrl ? [activeImageUrl] : undefined,
          brand: { '@type': 'Brand', name: config.brandName },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: price,
            availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#76529C] hover:underline mb-6"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`relative aspect-square rounded-3xl overflow-hidden border border-[#E6D9F5] shadow-card ${frameClass} ${
              activeImageUrl ? 'cursor-zoom-in' : ''
            }`}
            onMouseMove={activeImageUrl ? handleMouseMove : undefined}
            onMouseLeave={() => setZoomPos((p) => ({ ...p, active: false }))}
            onClick={() => activeImageUrl && setLightboxOpen(true)}
          >
            {activeImageUrl ? (
              <>
                <img
                  src={activeImageUrl}
                  alt={activeImage?.alt_text || product.name}
                  className="w-full h-full object-cover transition-transform duration-200"
                  style={
                    zoomPos.active
                      ? {
                          transform: 'scale(1.85)',
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        }
                      : undefined
                  }
                />
                <span className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/90 text-[#76529C] text-xs font-semibold shadow-soft inline-flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5" /> Hover or Click to Zoom
                </span>
              </>
            ) : (
              <ProductPhotoPlaceholder name={product.name} categoryName={product.category?.name} />
            )}
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    idx === activeImageIndex
                      ? 'border-[#76529C] shadow-soft scale-105'
                      : 'border-[#E6D9F5] opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img.image_url)}
                    alt={img.alt_text || `${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E6D9F5] p-6 sm:p-8 shadow-card space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#F4EEFB] text-[#76529C] text-xs font-semibold">
                {product.category?.name}
              </span>
              {product.sku && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6FF] border border-[#E6D9F5] text-[11px] text-[#6E6278]">
                  <Hash className="w-3 h-3" /> {product.sku}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F]">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#76529C]">
                {formatINR(price)}
              </span>
              {mrp > price && (
                <>
                  <span className="text-base text-[#8D7F99] line-through">{formatINR(mrp)}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                    Save {discountPct}%
                  </span>
                </>
              )}
              <span
                className={`ml-auto text-xs font-semibold px-3 py-1 rounded-full border ${
                  inStock
                    ? 'bg-[#FAF6FF] border-[#E6D9F5] text-[#39313F]'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {inStock ? `${maxStock} in stock` : 'Out of Stock'}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#6E6278] leading-relaxed">{product.description}</p>

          {product.variants?.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#39313F] mb-2.5">
                Select Option:{' '}
                <span className="text-[#76529C]">
                  {selectedColor}
                  {product.variants.find((v) => v.id === selectedVariantId)?.size_label
                    ? ` (${product.variants.find((v) => v.id === selectedVariantId).size_label})`
                    : ''}
                </span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariantId ? selectedVariantId === v.id : selectedColor === v.color_name;
                  const vPrice = Number(v.price_override_inr || 0);
                  const vOut = v.is_available === false || Number(v.stock_quantity ?? 1) <= 0;

                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVariant(v)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'border-[#76529C] bg-[#F4EEFB] text-[#76529C] shadow-soft'
                          : 'border-[#E6D9F5] bg-white text-[#39313F] hover:bg-[#FAF6FF]'
                      } ${vOut ? 'opacity-55 line-through' : ''}`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-[#CBB4E6]"
                        style={{ backgroundColor: v.color_hex || '#B69AD8' }}
                      />
                      <span>
                        {v.color_name}
                        {v.size_label ? ` (${v.size_label})` : ''}
                        {vPrice > 0 ? ` • ${formatINR(vPrice)}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#39313F] mb-2">
                Quantity
              </label>
              <div className="inline-flex items-center border border-[#E6D9F5] rounded-full bg-[#FAF6FF] px-1 py-1">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 rounded-full hover:bg-[#E6D9F5] text-[#76529C] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  disabled={!inStock || quantity >= maxStock}
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  className="p-2 rounded-full hover:bg-[#E6D9F5] text-[#76529C] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {product.allow_customization && (
              <div className="sm:col-span-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#39313F] mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#76529C]" />
                  Custom Colour / Design Note (Optional)
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Pastel lilac petals with white border"
                  className="w-full px-4 py-2.5 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() =>
                addToCart(product, {
                  quantity,
                  selectedColor,
                  variantId: selectedVariantId,
                  customNote,
                })
              }
              className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-45 text-white font-semibold text-sm shadow-lavender transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {inStock ? 'Add to Cart' : 'Currently Out of Stock'}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold text-sm shadow-soft transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire / Order on WhatsApp
            </a>
          </div>

          {productSpecs.length > 0 && (
            <div className="pt-5 border-t border-[#E6D9F5] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {productSpecs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="p-3 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5]">
                  <Icon className="w-4 h-4 text-[#76529C] mb-1" />
                  <p className="font-semibold text-[#39313F]">{label}</p>
                  <p className="text-[#6E6278] mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {lightboxOpen && activeImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#39313F]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom preview"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white text-[#39313F]"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImageUrl}
            alt={product.name}
            className="max-w-full max-h-[88vh] rounded-3xl shadow-2xl object-contain bg-white"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-bold text-[#39313F] mb-6">
            You Might Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
