import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [availableOnly, setAvailableOnly] = useState(searchParams.get('available') === 'true');

  useEffect(() => {
    apiRequest('/api/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null) setSearch(urlSearch);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (categorySlug) params.set('category', categorySlug);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);
    if (availableOnly) params.set('available', 'true');

    apiRequest(`/api/products?${params.toString()}`)
      .then((res) => setProducts(res.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [categorySlug, search, sort, availableOnly]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const handleCategorySelect = (slug) => {
    if (!slug) {
      navigate('/shop');
    } else {
      navigate(`/shop/${slug}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SEO
        title={activeCategory ? activeCategory.name : 'Shop Handmade Crochet Products'}
        description={
          activeCategory?.description ||
          "Browse handmade crochet keychains, scrunchies, crochet hair accessories, rubber bands, handmade gifts, and custom orders at Vati's Crochet Corner."
        }
      />

      {/* Header */}
      <div className="rounded-3xl lavender-band-gradient border border-[#E6D9F5] p-7 sm:p-10 mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
          Handmade Catalogue
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#39313F] mt-1">
          {activeCategory ? activeCategory.name : 'All Crochet Creations'}
        </h1>
        <p className="text-sm sm:text-base text-[#6E6278] max-w-2xl mt-2">
          {activeCategory?.description ||
            'Thoughtfully handmade crochet keychains, scrunchies, hair accessories, rubber bands, and custom gifts—crafted with soft yarns and pastel lavender charm.'}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => handleCategorySelect(null)}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
            !categorySlug
              ? 'bg-[#76529C] text-white shadow-soft'
              : 'bg-white border border-[#E6D9F5] text-[#39313F] hover:bg-[#F4EEFB]'
          }`}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategorySelect(cat.slug)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              categorySlug === cat.slug
                ? 'bg-[#76529C] text-white shadow-soft'
                : 'bg-white border border-[#E6D9F5] text-[#39313F] hover:bg-[#F4EEFB]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search, Sort & Availability Bar */}
      <div className="bg-white rounded-2xl border border-[#E6D9F5] p-4 mb-8 shadow-soft flex flex-col md:flex-row items-stretch md:items-center gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#76529C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keychains, scrunchies, floral clips..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                searchParams.delete('search');
                setSearchParams(searchParams);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8D7F99] hover:text-[#39313F]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#39313F] cursor-pointer px-3 py-2 rounded-full bg-[#FAF6FF] border border-[#E6D9F5]">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="accent-[#76529C] rounded"
            />
            <span>In Stock Only</span>
          </label>

          <div className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#76529C]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs sm:text-sm font-medium text-[#39313F] focus:outline-none focus:ring-2 focus:ring-[#B69AD8]"
            >
              <option value="newest">Newest First</option>
              <option value="bestseller">Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-3xl bg-[#F4EEFB] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#E6D9F5]">
          <p className="font-display text-2xl font-bold text-[#39313F]">
            No matching crochet pieces found
          </p>
          <p className="text-sm text-[#6E6278] mt-1 mb-5">
            Try clearing filters or request a custom handmade design!
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setAvailableOnly(false);
              navigate('/shop');
            }}
            className="px-6 py-2.5 rounded-full bg-[#76529C] text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
