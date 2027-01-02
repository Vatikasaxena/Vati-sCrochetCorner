import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Sparkles,
  Palette,
  Award,
  Star,
  Instagram,
  Youtube,
  Play,
  Flower2,
  Camera,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatINR, resolveImageUrl } from '../utils/constants';
import { useStore } from '../context/StoreContext';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { LavenderSprig, ProductPhotoPlaceholder } from '../components/FloralDecorations';

const WHY_CHOOSE_US = [
  {
    icon: Heart,
    title: '100% Handmade With Love',
    desc: 'Every keychain, scrunchie, and hair accessory is carefully crocheted stitch by stitch—never mass-produced.',
  },
  {
    icon: Flower2,
    title: 'Signature Floral Designs',
    desc: 'Delicate petals, neat puff stitches, and timeless pastel lavender aesthetics crafted to elevate everyday styling.',
  },
  {
    icon: Palette,
    title: 'Customisable Colours',
    desc: 'Need a shade to match your outfit, bridesmaid theme, or gift hamper? Request custom colours on any piece.',
  },
  {
    icon: Award,
    title: 'Premium Soft Yarns',
    desc: 'We select gentle, hair-friendly cotton and milk-cotton yarns that stay soft, durable, and snag-free.',
  },
];

export default function HomePage() {
  const { config } = useStore();
  const [categories, setCategories] = useState([]);
  const [allPublished, setAllPublished] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest('/api/categories'),
      apiRequest('/api/products'),
      apiRequest('/api/products?featured=true'),
      apiRequest('/api/products?bestSeller=true'),
      apiRequest('/api/products?newArrival=true'),
      apiRequest('/api/testimonials'),
      apiRequest('/api/gallery'),
    ])
      .then(([catRes, allRes, featRes, bestRes, newRes, testRes, galRes]) => {
        setCategories(catRes.categories || []);
        const allProds = allRes.products || [];
        setAllPublished(allProds);
        setFeatured((featRes.products?.length ? featRes.products : allProds).slice(0, 4));
        setBestSellers((bestRes.products || []).slice(0, 4));
        setNewArrivals((newRes.products?.length ? newRes.products : allProds).slice(0, 4));
        setTestimonials(testRes.testimonials || []);
        setGallery(galRes.images || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const heroPreviewProducts = (featured.length ? featured : allPublished).slice(0, 3);

  return (
    <div>
      <SEO
        title="Handmade Crochet Keychains, Scrunchies & Hair Accessories"
        description={`${config.brandName} — ${config.tagline} Shop handmade crochet keychains, scrunchies, hair accessories, rubber bands, and custom crochet gifts in India.`}
        keywords="Handmade Crochet Products, Crochet Keychains, Handmade Scrunchies, Crochet Hair Accessories, Handmade Gifts India, Custom Crochet Gifts"
        structuredData={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Store',
              name: config.brandName,
              alternateName: "Vati's Craft Lab",
              url: 'https://www.vatiscraftlab.in',
              image: 'https://www.vatiscraftlab.in/og-image.jpg',
              logo: 'https://www.vatiscraftlab.in/og-image.jpg',
              description:
                'Handmade crochet keychains, ruffled scrunchies, floral hair accessories, gentle hair ties, and custom handmade gifts shipped across India.',
              priceRange: '₹₹',
              currenciesAccepted: 'INR',
              address: {
                '@type': 'PostalAddress',
                addressCountry: 'IN',
              },
              email: config.social?.email,
              telephone: config.social?.phone ? `+91${config.social.phone}` : undefined,
              sameAs: [
                config.social?.instagram,
                config.social?.youtube,
                config.social?.facebook,
              ].filter(Boolean),
            },
            {
              '@type': 'WebSite',
              name: config.brandName,
              url: 'https://www.vatiscraftlab.in',
              potentialAction: {
                '@type': 'SearchAction',
                target: 'https://www.vatiscraftlab.in/shop?search={search_term_string}',
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: "Where can I buy handmade crochet keychains, scrunchies, and gifts in India?",
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: "You can order 100% handmade crochet keychains, ruffled scrunchies, floral hair accessories, rubber bands, and gift sets directly from Vati's Crochet Corner at https://www.vatiscraftlab.in with pan-India delivery.",
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Do you accept custom crochet orders and bulk gifting?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes. Custom yarn colours, flower designs, sizes, and birthday/event gift hampers can be requested directly on product pages, via the Contact page, or on WhatsApp.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Do I need to create an account to place an order?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'No. We offer fast guest checkout with UPI online payment and live order tracking using your Order Number and mobile number.',
                  },
                },
              ],
            },
          ],
        }}
      />

      {/* 1. Hero Section */}
      <section className="lavender-hero-gradient relative overflow-hidden border-b border-[#E6D9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 border border-[#E6D9F5] shadow-soft text-xs font-semibold text-[#76529C]">
              <LavenderSprig className="w-4 h-4" />
              <span>Small Creative Handmade Studio • India</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#39313F] leading-[1.08]">
              {config.brandName}
              <span className="block text-[#76529C] italic font-medium mt-2 text-3xl sm:text-4xl lg:text-[2.65rem]">
                &ldquo;{config.tagline}&rdquo;
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#6E6278] leading-relaxed max-w-xl">
              Discover delicate, studio-crafted crochet keychains, ruffled scrunchies, floral hair
              clips, and gentle rubber bands—thoughtfully handmade in pastel lavender hues and custom
              colours just for you.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white font-semibold text-sm shadow-lavender transition-all hover:-translate-y-0.5"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/track-order"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/90 hover:bg-[#F4EEFB] border border-[#B69AD8] text-[#76529C] font-semibold text-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Track My Order
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-[#6E6278]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#76529C]" /> No Account Needed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B69AD8]" /> Custom Colours Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#76529C]" /> Direct WhatsApp Updates
              </span>
            </div>
          </div>

          {/* Hero Showcase strictly from published MySQL products (or studio banner) */}
          <div className="lg:col-span-6 relative">
            {heroPreviewProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-5 items-center">
                <div className="space-y-4 sm:space-y-5">
                  <Link
                    to={`/product/${heroPreviewProducts[0].slug}`}
                    className="block rounded-3xl overflow-hidden bg-white border border-[#E6D9F5] shadow-lavender group"
                  >
                    <div className="aspect-[4/5] studio-frame-lavender overflow-hidden">
                      {heroPreviewProducts[0].images?.[0]?.image_url ? (
                        <img
                          src={resolveImageUrl(heroPreviewProducts[0].images[0].image_url)}
                          alt={heroPreviewProducts[0].name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <ProductPhotoPlaceholder
                          name={heroPreviewProducts[0].name}
                          categoryName={heroPreviewProducts[0].category?.name}
                        />
                      )}
                    </div>
                    <div className="p-3.5 bg-white">
                      <p className="font-display text-lg font-semibold text-[#39313F] line-clamp-1">
                        {heroPreviewProducts[0].name}
                      </p>
                      <p className="text-xs font-bold text-[#76529C]">
                        {formatINR(heroPreviewProducts[0].price_inr)}
                      </p>
                    </div>
                  </Link>
                </div>

                <div className="space-y-4 sm:space-y-5 pt-8">
                  {heroPreviewProducts.slice(1, 3).map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      className="block rounded-3xl overflow-hidden bg-white border border-[#E6D9F5] shadow-card group"
                    >
                      <div className="aspect-square studio-frame-white overflow-hidden">
                        {prod.images?.[0]?.image_url ? (
                          <img
                            src={resolveImageUrl(prod.images[0].image_url)}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <ProductPhotoPlaceholder name={prod.name} categoryName={prod.category?.name} />
                        )}
                      </div>
                      <div className="p-3 bg-white flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[#39313F] line-clamp-1">
                          {prod.name}
                        </span>
                        <span className="text-xs font-bold text-[#76529C] shrink-0">
                          {formatINR(prod.price_inr)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-[2rem] bg-white/90 border border-[#E6D9F5] p-10 shadow-lavender text-center space-y-4">
                {config.bannerUrl ? (
                  <img
                    src={resolveImageUrl(config.bannerUrl)}
                    alt={config.brandName}
                    className="w-full h-72 object-cover rounded-2xl"
                  />
                ) : (
                  <LavenderSprig className="w-16 h-16 mx-auto text-[#76529C]" />
                )}
                <h2 className="font-display text-3xl font-bold text-[#39313F]">
                  Fresh Handmade Drops Coming Soon
                </h2>
                <p className="text-sm text-[#6E6278]">
                  Every piece shown in our boutique is published directly from our studio inventory.
                  Reach out on WhatsApp for custom crochet requests!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
              Curated Collections
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
              Explore Our Crochet Categories
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#76529C] hover:underline inline-flex items-center gap-1">
            View Full Catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop/${cat.slug}`}
              className="group p-5 rounded-3xl bg-white hover:bg-[#FAF6FF] border border-[#E6D9F5] shadow-soft hover:shadow-card transition-all text-center flex flex-col items-center justify-between"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F4EEFB] group-hover:bg-[#E6D9F5] flex items-center justify-center mb-3 transition-colors">
                <LavenderSprig className="w-6 h-6 text-[#76529C]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#39313F] group-hover:text-[#76529C] leading-snug">
                {cat.name}
              </h3>
              <span className="mt-2 text-[11px] font-medium text-[#76529C]">Explore →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured / Latest Published Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <SectionHeader
          eyebrow="Handpicked For You"
          title="Featured Crochet Pieces"
          actionLink="/shop"
          actionText="Shop All"
        />
        <ProductGrid products={featured} loading={loading} />
      </section>

      {/* 4. Best Sellers (shown when published best sellers exist) */}
      {bestSellers.length > 0 && (
        <section className="lavender-band-gradient py-16 my-8 border-y border-[#E6D9F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Customer Favourites"
              title="Best Sellers"
              actionLink="/shop?sort=bestseller"
              actionText="Explore Best Sellers"
            />
            <ProductGrid products={bestSellers} loading={loading} />
          </div>
        </section>
      )}

      {/* 5. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <SectionHeader
            eyebrow="Fresh Off The Hook"
            title="New Arrivals"
            actionLink="/shop?sort=newest"
            actionText="See What's New"
          />
          <ProductGrid products={newArrivals} loading={loading} />
        </section>
      )}

      {/* 6. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-[2rem] bg-gradient-to-br from-[#FAF6FF] to-[#EFE4FA] border border-[#E6D9F5] p-8 sm:p-12 shadow-card">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
              The Vati Promise
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
              Why Choose {config.brandName}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/90 rounded-2xl p-6 border border-[#E6D9F5] shadow-soft hover:shadow-card transition-shadow"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#F4EEFB] text-[#76529C] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#39313F] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#6E6278] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Customer Testimonials (from DB) */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
              Kind Words
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
              Loved by Our Handmade Community
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl p-7 border border-[#E6D9F5] shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4 text-[#76529C]">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#B69AD8] text-[#76529C]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#39313F] leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#F4EEFB]">
                  <p className="font-semibold text-sm text-[#39313F]">
                    {t.customer_name} {t.city ? `• ${t.city}` : ''}
                  </p>
                  {t.product_purchased && (
                    <p className="text-xs text-[#76529C] mt-0.5">{t.product_purchased}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Instagram Gallery & YouTube Videos Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-[#E6D9F5] shadow-card flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#76529C] uppercase tracking-wider">
                  <Instagram className="w-4 h-4" /> @glamour_grind2707
                </span>
                <h2 className="font-display text-3xl font-bold text-[#39313F] mt-0.5">
                  Instagram Crochet Gallery
                </h2>
              </div>
              <a
                href={config.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4EEFB] hover:bg-[#E6D9F5] text-[#76529C] text-xs font-semibold transition-colors"
              >
                Follow on Instagram <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {gallery.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {gallery.slice(0, 6).map((img) => (
                  <Link
                    key={img.id}
                    to={img.product?.slug ? `/product/${img.product.slug}` : '/shop'}
                    className="group relative aspect-square rounded-2xl overflow-hidden border border-[#E6D9F5] studio-frame-lavender"
                  >
                    <img
                      src={resolveImageUrl(img.image_url)}
                      alt={img.alt_text || img.product?.name || 'Handmade crochet product'}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#39313F]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[11px] text-white font-medium line-clamp-1">
                        {img.product?.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex-1 rounded-2xl studio-frame-lavender border border-dashed border-[#B69AD8] p-8 flex flex-col items-center justify-center text-center">
                <Camera className="w-8 h-8 text-[#76529C] mb-2" />
                <p className="font-display text-xl font-semibold text-[#39313F]">
                  Real Product Photographs Appear Here
                </p>
                <p className="text-xs text-[#6E6278] max-w-md mt-1 mb-4">
                  New handmade studio photographs of our latest creations appear here automatically.
                </p>
                <a
                  href={config.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[#76529C] underline"
                >
                  Visit @glamour_grind2707 on Instagram →
                </a>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl p-7 bg-gradient-to-br from-[#76529C] to-[#5B3D7B] text-white shadow-lavender flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-4">
                <Youtube className="w-4 h-4" />
                <span>YouTube Studio</span>
              </div>
              <h2 className="font-display text-3xl font-bold leading-tight">
                Watch Our Crochet Creations &amp; Behind-the-Scenes
              </h2>
              <p className="text-sm text-[#E6D9F5] mt-3 leading-relaxed">
                Explore reels, yarn crafting moments, packaging orders, and close-up looks at our
                handmade keychains, scrunchies, and floral accessories on YouTube.
              </p>
            </div>

            <div className="my-6 rounded-2xl bg-white/10 border border-white/20 p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white text-[#76529C] flex items-center justify-center flex-shrink-0 shadow-md">
                <Play className="w-6 h-6 fill-[#76529C]" />
              </div>
              <div>
                <p className="font-semibold text-sm">@glamour_grind27</p>
                <p className="text-xs text-[#E6D9F5] mt-0.5">
                  Crochet tutorials, handmade showcases &amp; studio vlogs
                </p>
              </div>
            </div>

            <a
              href={config.social.youtube}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-white text-[#76529C] hover:bg-[#FAF6FF] font-semibold text-sm transition-colors"
            >
              <Youtube className="w-4 h-4" />
              Watch on YouTube
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title, actionLink, actionText }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          {eyebrow}
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
          {title}
        </h2>
      </div>
      <Link
        to={actionLink}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#76529C] hover:underline"
      >
        {actionText} <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

function ProductGrid({ products, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-96 rounded-3xl bg-[#F4EEFB] animate-pulse" />
        ))}
      </div>
    );
  }
  if (!products.length) {
    return (
      <div className="rounded-3xl bg-white border border-[#E6D9F5] p-10 text-center">
        <p className="font-display text-2xl font-semibold text-[#39313F]">
          No published products in this collection yet
        </p>
        <p className="text-xs text-[#6E6278] mt-1">
          New handmade creations are added to this collection soon. Check back shortly!
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
