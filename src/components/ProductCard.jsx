import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Zap, Sparkles } from 'lucide-react';
import { formatINR, resolveImageUrl } from '../utils/constants';
import { useCart } from '../context/CartContext';
import { ProductPhotoPlaceholder } from './FloralDecorations';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const primaryImage =
    product.images?.find((img) => img.is_primary && !img.variant_id) ||
    product.images?.find((img) => !img.variant_id) ||
    product.images?.find((img) => img.is_primary) ||
    product.images?.[0] ||
    null;
  const imageUrl = primaryImage ? resolveImageUrl(primaryImage.image_url) : null;
  const frameClass =
    primaryImage?.display_style === 'white-bg' ? 'studio-frame-white' : 'studio-frame-lavender';

  const variants = product.variants || [];
  const defaultVariant = variants[0] || null;
  const defaultVariantPrice = Number(defaultVariant?.price_override_inr || 0);
  const inStock = product.is_available && Number(product.stock_quantity) > 0;
  const mrp = Number(product.mrp_inr || product.compare_at_price_inr || 0);
  const price = defaultVariantPrice > 0 ? defaultVariantPrice : Number(product.price_inr || 0);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const variantLinkedImage = defaultVariant
    ? product.images?.find((img) => Number(img.variant_id) === Number(defaultVariant.id)) ||
      (defaultVariant.image_url ? { image_url: defaultVariant.image_url } : null)
    : null;
  const displayImage = variantLinkedImage || primaryImage;
  const displayImageUrl = displayImage ? resolveImageUrl(displayImage.image_url) : imageUrl;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    await addToCart(product, {
      quantity: 1,
      selectedColor: variants[0]?.color_name || product.primary_color || 'As Shown',
      variantId: variants[0]?.id || null,
    });
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    const ok = await addToCart(product, {
      quantity: 1,
      selectedColor: variants[0]?.color_name || product.primary_color || 'As Shown',
      variantId: variants[0]?.id || null,
      openDrawer: false,
    });
    if (ok) navigate('/checkout');
  };

  return (
    <article className="group bg-white rounded-3xl border border-[#E6D9F5] shadow-card hover:shadow-lavender transition-all duration-300 overflow-hidden flex flex-col">
      <Link to={`/product/${product.slug}`} className={`relative aspect-[4/4] overflow-hidden ${frameClass}`}>
        {displayImageUrl ? (
          <img
            src={displayImageUrl}
            alt={displayImage?.alt_text || primaryImage?.alt_text || `${product.name} handmade crochet`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <ProductPhotoPlaceholder
            name={product.name}
            categoryName={product.category?.name}
          />
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_best_seller && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#76529C] text-white shadow-sm">
              Best Seller
            </span>
          )}
          {product.is_new_arrival && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FFFBFF]/95 text-[#76529C] border border-[#E6D9F5]">
              New
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-600 text-white shadow-sm">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {!inStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-[#39313F] text-white text-xs font-medium">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#76529C] font-medium mb-1">
          <span>{product.category?.name || 'Handmade Crochet'}</span>
          {product.size_label && (
            <span className="px-2 py-0.5 rounded-full bg-[#F4EEFB] text-[#6E6278]">
              {product.size_label}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="font-display text-xl font-semibold text-[#39313F] group-hover:text-[#76529C] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs text-[#6E6278] line-clamp-2 leading-relaxed">
          {product.short_description || product.description}
        </p>

        {variants.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-[#6E6278] mr-1">Colours:</span>
            {variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                title={v.color_name}
                className="w-4 h-4 rounded-full border border-[#D4C2EB] shadow-inner"
                style={{ backgroundColor: v.color_hex || '#B69AD8' }}
              />
            ))}
            {variants.length > 4 && (
              <span className="text-[11px] text-[#76529C]">+{variants.length - 4}</span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-[#39313F]">{formatINR(price)}</span>
            {mrp > price && (
              <span className="text-xs text-[#8D7F99] line-through">{formatINR(mrp)}</span>
            )}
            {product.allow_customization && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-[#76529C]">
                <Sparkles className="w-3 h-3" /> Customisable
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border border-[#B69AD8] text-[#76529C] hover:bg-[#F4EEFB] disabled:opacity-45 text-xs font-semibold transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] disabled:opacity-45 text-white text-xs font-semibold transition-colors shadow-soft"
            >
              <Zap className="w-3.5 h-3.5" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
