import { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Check,
  Image as ImageIcon,
  Boxes,
  History,
} from 'lucide-react';
import { apiRequest } from '../../../utils/api';
import { formatINR, resolveImageUrl } from '../../../utils/constants';

const EMPTY_FORM = {
  id: null,
  sku: '',
  name: '',
  category_id: '',
  price_inr: '',
  mrp_inr: '',
  short_description: '',
  description: '',
  dimensions: '',
  size_label: '',
  weight_grams: '',
  primary_color: '',
  material: '100% Soft Cotton / Milk Cotton Yarn',
  care_instructions: 'Gentle hand wash in cold water; dry flat in shade.',
  stock_quantity: 10,
  low_stock_threshold: 5,
  status: 'published',
  is_available: true,
  is_featured: false,
  is_best_seller: false,
  is_new_arrival: true,
  allow_customization: true,
  variants: [],
};

const createEmptyVariant = (defaultStock = 10) => ({
  id: null,
  color_name: '',
  color_hex: '#B69AD8',
  size_label: '',
  price_override_inr: '',
  image_url: '',
  stock_quantity: defaultStock,
  is_available: true,
});

export default function AdminProductsTab({
  products,
  categories,
  inventoryData,
  token,
  onRefresh,
  onNotice,
  onError,
}) {
  const [subView, setSubView] = useState('catalog'); // catalog | inventory
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoModalProduct, setPhotoModalProduct] = useState(null);
  const [uploadStyle, setUploadStyle] = useState('lavender-bg');
  const [uploadVariantId, setUploadVariantId] = useState('');
  const [uploading, setUploading] = useState(false);

  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [stockDelta, setStockDelta] = useState('5');
  const [stockNote, setStockNote] = useState('');

  const updateVariantField = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    }));
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, createEmptyVariant(prev.stock_quantity || 10)],
    }));
  };

  const removeVariantRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      sku: `VCC-${String(products.length + 1).padStart(4, '0')}`,
      category_id: categories[0]?.id || '',
      variants: [],
    });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    const variants = (prod.variants || []).map((v) => ({
      id: v.id,
      color_name: v.color_name || '',
      color_hex: v.color_hex || '#B69AD8',
      size_label: v.size_label || '',
      price_override_inr:
        v.price_override_inr !== null && v.price_override_inr !== undefined
          ? String(v.price_override_inr)
          : '',
      image_url: v.image_url || '',
      stock_quantity: v.stock_quantity ?? prod.stock_quantity ?? 10,
      is_available: v.is_available !== false,
    }));
    setForm({
      id: prod.id,
      sku: prod.sku || '',
      name: prod.name,
      category_id: prod.category_id,
      price_inr: prod.price_inr,
      mrp_inr: prod.mrp_inr || '',
      short_description: prod.short_description || '',
      description: prod.description || '',
      dimensions: prod.dimensions || '',
      size_label: prod.size_label || '',
      weight_grams: prod.weight_grams || '',
      primary_color: prod.primary_color || '',
      material: prod.material || '',
      care_instructions: prod.care_instructions || '',
      stock_quantity: prod.stock_quantity,
      low_stock_threshold: prod.low_stock_threshold ?? 5,
      status: prod.status || 'published',
      is_available: prod.is_available,
      is_featured: prod.is_featured,
      is_best_seller: prod.is_best_seller,
      is_new_arrival: prod.is_new_arrival,
      allow_customization: prod.allow_customization,
      variants,
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const cleanedVariants = (form.variants || [])
        .map((v) => ({
          ...(v.id ? { id: v.id } : {}),
          color_name: String(v.color_name || '').trim(),
          color_hex: v.color_hex || '#B69AD8',
          size_label: String(v.size_label || '').trim() || null,
          price_override_inr:
            v.price_override_inr === '' || v.price_override_inr === null
              ? null
              : Number(v.price_override_inr),
          image_url: String(v.image_url || '').trim() || null,
          stock_quantity: Number(v.stock_quantity ?? form.stock_quantity ?? 10),
          is_available: v.is_available !== false,
        }))
        .filter((v) => v.color_name);

      const payload = {
        ...form,
        mrp_inr: form.mrp_inr === '' ? null : form.mrp_inr,
        weight_grams: form.weight_grams === '' ? null : form.weight_grams,
        dimensions: form.dimensions.trim() || null,
        size_label: form.size_label.trim() || null,
        primary_color: form.primary_color.trim() || null,
        short_description: form.short_description.trim() || null,
        material: form.material.trim() || null,
        care_instructions: form.care_instructions.trim() || null,
        variants: cleanedVariants,
      };
      if (form.id) {
        await apiRequest(`/api/admin/products/${form.id}`, {
          method: 'PUT',
          token,
          body: payload,
        });
        onNotice('Product updated in MySQL.');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          token,
          body: payload,
        });
        onNotice('New product created & saved in MySQL.');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleQuickStatus = async (prod, newStatus) => {
    try {
      await apiRequest(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        token,
        body: { status: newStatus, is_available: newStatus === 'published' },
      });
      onNotice(`"${prod.name}" marked as ${newStatus}.`);
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Remove this product from the catalogue? Historical order records are preserved.')) {
      return;
    }
    try {
      await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE', token });
      onNotice('Product removed from public storefront.');
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleUploadPhotos = async (e) => {
    const files = e.target.files;
    if (!files?.length || !photoModalProduct) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('display_style', uploadStyle);
      if (uploadVariantId) {
        fd.append('variant_id', uploadVariantId);
      }
      Array.from(files).forEach((f) => fd.append('images', f));
      await apiRequest(`/api/admin/products/${photoModalProduct.id}/images`, {
        method: 'POST',
        token,
        body: fd,
        isFormData: true,
      });
      onNotice('Product photographs uploaded.');
      await onRefresh();
      const refreshed = await apiRequest('/api/admin/products', { token });
      setPhotoModalProduct(
        (refreshed.products || []).find((p) => p.id === photoModalProduct.id) || null
      );
    } catch (err) {
      onError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    try {
      await apiRequest(`/api/admin/products/${stockModalProduct.id}/adjust-stock`, {
        method: 'POST',
        token,
        body: { change_amount: Number(stockDelta), note: stockNote },
      });
      onNotice('Stock adjusted & logged.');
      setStockModalProduct(null);
      setStockNote('');
      await onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-view Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubView('catalog')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${
              subView === 'catalog'
                ? 'bg-[#76529C] text-white'
                : 'bg-white border border-[#E6D9F5] text-[#39313F]'
            }`}
          >
            <Boxes className="w-4 h-4" /> Products Catalogue ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('inventory')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${
              subView === 'inventory'
                ? 'bg-[#76529C] text-white'
                : 'bg-white border border-[#E6D9F5] text-[#39313F]'
            }`}
          >
            <History className="w-4 h-4" /> Inventory &amp; Stock Logs
          </button>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-xs font-semibold shadow-soft"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {subView === 'catalog' ? (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card overflow-x-auto">
          {products.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="font-display text-2xl font-bold text-[#39313F]">
                No products created yet
              </p>
              <p className="text-xs text-[#6E6278]">
                Click &ldquo;Add Product&rdquo; to publish your first handmade crochet product to the live store.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E6D9F5] text-[11px] uppercase text-[#6E6278]">
                  <th className="py-3 pr-4">Photo</th>
                  <th className="py-3 pr-4">SKU &amp; Product</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Selling / MRP</th>
                  <th className="py-3 pr-4">Stock</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEFB]">
                {products.map((prod) => {
                  const thumb = prod.images?.find((i) => i.is_primary) || prod.images?.[0];
                  const isLow = Number(prod.stock_quantity) <= Number(prod.low_stock_threshold || 5);
                  return (
                    <tr key={prod.id}>
                      <td className="py-3 pr-4">
                        {thumb ? (
                          <img
                            src={resolveImageUrl(thumb.image_url)}
                            alt={prod.name}
                            className="w-12 h-12 rounded-xl object-cover border border-[#E6D9F5]"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#F4EEFB] flex items-center justify-center text-[#76529C]">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#39313F]">{prod.name}</p>
                        <p className="text-[11px] text-[#6E6278]">
                          SKU: {prod.sku} • {prod.images?.length || 0} photos
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs">{prod.category?.name}</td>
                      <td className="py-3 pr-4">
                        <span className="font-bold text-[#76529C]">{formatINR(prod.price_inr)}</span>
                        {prod.mrp_inr && Number(prod.mrp_inr) > Number(prod.price_inr) && (
                          <span className="block text-[11px] text-[#8D7F99] line-through">
                            {formatINR(prod.mrp_inr)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => {
                            setStockModalProduct(prod);
                            setStockDelta('5');
                          }}
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            prod.stock_quantity <= 0
                              ? 'bg-rose-100 text-rose-700'
                              : isLow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-[#F4EEFB] text-[#76529C]'
                          }`}
                        >
                          {prod.stock_quantity} units (±)
                        </button>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={prod.status}
                          onChange={(e) => handleQuickStatus(prod, e.target.value)}
                          className="px-2.5 py-1 rounded-full border border-[#E6D9F5] bg-[#FAF6FF] text-xs font-semibold"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="disabled">Disabled</option>
                        </select>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setUploadVariantId('');
                            setPhotoModalProduct(prod);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F4EEFB] text-[#76529C] text-xs font-semibold"
                        >
                          <Upload className="w-3.5 h-3.5" /> Photos
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(prod)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E6D9F5] text-xs font-semibold"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full text-rose-600 hover:bg-rose-50 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E6D9F5] p-6 shadow-card space-y-5">
          <h2 className="font-display text-2xl font-bold">Stock Movement History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E6D9F5] uppercase text-[#6E6278]">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Product (SKU)</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2 pr-4">Change</th>
                  <th className="py-2 pr-4">Prev → New</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEFB]">
                {(inventoryData?.transactions || []).map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 pr-4 text-[#6E6278]">
                      {new Date(tx.created_at).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold">
                      {tx.product?.name} ({tx.product?.sku})
                    </td>
                    <td className="py-2.5 pr-4 uppercase text-[10px] font-bold text-[#76529C]">
                      {tx.reason}
                    </td>
                    <td
                      className={`py-2.5 pr-4 font-bold ${
                        tx.change_amount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {tx.change_amount >= 0 ? `+${tx.change_amount}` : tx.change_amount}
                    </td>
                    <td className="py-2.5 pr-4">
                      {tx.previous_stock} → <strong>{tx.new_stock}</strong>
                    </td>
                    <td className="py-2.5 text-[#6E6278]">{tx.note || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Add / Edit Product */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#39313F]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E6D9F5] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-7 shadow-2xl">
            <h2 className="font-display text-3xl font-bold mb-4">
              {form.id ? 'Edit Handmade Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Unique SKU *</label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Publish Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  >
                    <option value="published">Published (Visible on Storefront)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="disabled">Disabled (Hidden)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price_inr}
                    onChange={(e) => setForm({ ...form, price_inr: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    MRP (₹) <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Leave blank if none"
                    value={form.mrp_inr}
                    onChange={(e) => setForm({ ...form, mrp_inr: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Low Stock Alert</label>
                  <input
                    type="number"
                    min="0"
                    value={form.low_stock_threshold}
                    onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Primary Colour <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Lavender, Multi-colour"
                    value={form.primary_color}
                    onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Size / Set <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Medium, Combo of 3"
                    value={form.size_label}
                    onChange={(e) => setForm({ ...form, size_label: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Dimensions <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 10 × 5 cm (blank if multi)"
                    value={form.dimensions}
                    onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Weight (g) <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="Optional"
                    value={form.weight_grams}
                    onChange={(e) => setForm({ ...form, weight_grams: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold">
                    Colour / Size Variants &amp; Prices{' '}
                    <span className="font-normal text-[#6E6278]">
                      (Optional — leave price blank to use base price)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4EEFB] hover:bg-[#E6D9F5] text-[#76529C] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Variant
                  </button>
                </div>

                {form.variants.length === 0 ? (
                  <p className="text-[11px] text-[#6E6278] px-3 py-2 rounded-xl bg-[#FAF6FF] border border-dashed border-[#E6D9F5]">
                    No variants added yet. Click &ldquo;Add Variant&rdquo; to set different colours,
                    sizes, prices, and stock — then upload/assign a photo per variant via the{' '}
                    <strong>Photos</strong> button.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.variants.map((v, idx) => (
                      <div
                        key={v.id || `new-${idx}`}
                        className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-2xl bg-[#FAF6FF] border border-[#E6D9F5]"
                      >
                        <div className="col-span-5 sm:col-span-3">
                          <input
                            type="text"
                            placeholder="Colour (e.g. Lilac)"
                            value={v.color_name}
                            onChange={(e) => updateVariantField(idx, 'color_name', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6D9F5] bg-white text-xs"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
                          <input
                            type="color"
                            title="Colour swatch"
                            value={v.color_hex || '#B69AD8'}
                            onChange={(e) => updateVariantField(idx, 'color_hex', e.target.value)}
                            className="w-8 h-8 rounded-lg border border-[#E6D9F5] bg-white cursor-pointer p-0.5"
                          />
                        </div>
                        <div className="col-span-5 sm:col-span-2">
                          <input
                            type="text"
                            placeholder="Size (opt.)"
                            value={v.size_label}
                            onChange={(e) => updateVariantField(idx, 'size_label', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6D9F5] bg-white text-xs"
                          />
                        </div>
                        <div className="col-span-5 sm:col-span-3">
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            placeholder="Price ₹ (base)"
                            value={v.price_override_inr}
                            onChange={(e) =>
                              updateVariantField(idx, 'price_override_inr', e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6D9F5] bg-white text-xs"
                          />
                        </div>
                        <div className="col-span-5 sm:col-span-2">
                          <input
                            type="number"
                            min="0"
                            placeholder="Stock"
                            value={v.stock_quantity}
                            onChange={(e) =>
                              updateVariantField(idx, 'stock_quantity', e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6D9F5] bg-white text-xs"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeVariantRow(idx)}
                            title="Remove variant"
                            className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Material <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 100% Soft Cotton Yarn"
                    value={form.material}
                    onChange={(e) => setForm({ ...form, material: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Care Instructions <span className="font-normal text-[#6E6278]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Gentle hand wash in cold water"
                    value={form.care_instructions}
                    onChange={(e) => setForm({ ...form, care_instructions: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Short Summary <span className="font-normal text-[#6E6278]">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Brief 1-line summary for product cards (optional)"
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-medium">
                {[
                  ['is_available', 'Available'],
                  ['is_featured', 'Featured'],
                  ['is_best_seller', 'Best Seller'],
                  ['is_new_arrival', 'New Arrival'],
                  ['allow_customization', 'Customisable'],
                ].map(([field, label]) => (
                  <label key={field} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field])}
                      onChange={(e) => setForm({ ...form, [field]: e.target.checked })}
                      className="accent-[#76529C]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#E6D9F5] text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#76529C] text-white text-sm font-semibold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Adjust Stock */}
      {stockModalProduct && (
        <div className="fixed inset-0 z-50 bg-[#39313F]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustStock}
            className="bg-white rounded-3xl border border-[#E6D9F5] max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-display text-2xl font-bold">
              Adjust Stock: {stockModalProduct.name}
            </h3>
            <p className="text-xs text-[#6E6278]">
              Current Stock: <strong>{stockModalProduct.stock_quantity}</strong> units
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Adjustment (+/- quantity, e.g. +10 or -2)
              </label>
              <input
                required
                type="number"
                value={stockDelta}
                onChange={(e) => setStockDelta(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Reason Note</label>
              <input
                type="text"
                value={stockNote}
                onChange={(e) => setStockNote(e.target.value)}
                placeholder="Restocked batch / Damaged item"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6D9F5] bg-[#FAF6FF] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStockModalProduct(null)}
                className="px-4 py-2 rounded-full border border-[#E6D9F5] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#76529C] text-white text-xs font-semibold"
              >
                Apply Stock Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Upload & Manage Product Photographs */}
      {photoModalProduct && (
        <div className="fixed inset-0 z-50 bg-[#39313F]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E6D9F5] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#39313F]">
                  Upload Product Photographs
                </h2>
                <p className="text-xs text-[#6E6278] mt-0.5">{photoModalProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalProduct(null)}
                className="px-3 py-1 rounded-full bg-[#F4EEFB] text-xs font-semibold text-[#76529C]"
              >
                Close
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF6FF] border border-dashed border-[#B69AD8] space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-semibold text-[#39313F]">Studio Backdrop Style:</label>
                <select
                  value={uploadStyle}
                  onChange={(e) => setUploadStyle(e.target.value)}
                  className="px-3 py-1.5 rounded-full border border-[#E6D9F5] bg-white text-xs font-semibold"
                >
                  <option value="lavender-bg">Lavender Studio Background</option>
                  <option value="white-bg">Clean White Studio Background</option>
                  <option value="closeup">Close-up Detail Shot</option>
                  <option value="lifestyle">Hair Accessory Lifestyle Shot</option>
                </select>
              </div>

              {(photoModalProduct.variants || []).length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs font-semibold text-[#39313F]">
                    Link to Variant / Colour:
                  </label>
                  <select
                    value={uploadVariantId}
                    onChange={(e) => setUploadVariantId(e.target.value)}
                    className="px-3 py-1.5 rounded-full border border-[#E6D9F5] bg-white text-xs font-semibold"
                  >
                    <option value="">General Product Photo (All Colours)</option>
                    {photoModalProduct.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.color_name}
                        {v.size_label ? ` (${v.size_label})` : ''}
                        {Number(v.price_override_inr) > 0
                          ? ` — ${formatINR(v.price_override_inr)}`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <label className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Select Product Photos'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleUploadPhotos}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {(photoModalProduct.images || []).map((img) => {
                const linkedVariant = (photoModalProduct.variants || []).find(
                  (v) => Number(v.id) === Number(img.variant_id)
                );
                return (
                <div
                  key={img.id}
                  className="rounded-2xl border border-[#E6D9F5] overflow-hidden bg-white shadow-soft"
                >
                  <div className="aspect-square relative">
                    <img
                      src={resolveImageUrl(img.image_url)}
                      alt={img.alt_text || photoModalProduct.name}
                      className="w-full h-full object-cover"
                    />
                    {img.is_primary && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#76529C] text-white text-[10px] font-semibold">
                        Primary
                      </span>
                    )}
                    {linkedVariant && (
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 border border-[#E6D9F5] text-[#39313F] text-[10px] font-semibold">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-[#CBB4E6]"
                          style={{ backgroundColor: linkedVariant.color_hex || '#B69AD8' }}
                        />
                        {linkedVariant.color_name}
                      </span>
                    )}
                  </div>
                  {(photoModalProduct.variants || []).length > 0 && (
                    <div className="px-2 pt-2">
                      <select
                        value={img.variant_id || ''}
                        onChange={async (e) => {
                          try {
                            await apiRequest(
                              `/api/admin/products/${photoModalProduct.id}/images/${img.id}/variant`,
                              {
                                method: 'PUT',
                                token,
                                body: { variant_id: e.target.value || null },
                              }
                            );
                            await onRefresh();
                            const refreshed = await apiRequest('/api/admin/products', { token });
                            setPhotoModalProduct(
                              (refreshed.products || []).find((p) => p.id === photoModalProduct.id) ||
                                null
                            );
                            onNotice('Photo variant link updated.');
                          } catch (err) {
                            onError(err.message);
                          }
                        }}
                        className="w-full px-2 py-1 rounded-lg border border-[#E6D9F5] bg-[#FAF6FF] text-[11px] font-medium"
                      >
                        <option value="">General photo</option>
                        {photoModalProduct.variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.color_name}
                            {v.size_label ? ` (${v.size_label})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="p-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(
                          `/api/admin/products/${photoModalProduct.id}/images/${img.id}/primary`,
                          { method: 'PUT', token }
                        );
                        await onRefresh();
                        const refreshed = await apiRequest('/api/admin/products', { token });
                        setPhotoModalProduct(
                          (refreshed.products || []).find((p) => p.id === photoModalProduct.id) || null
                        );
                      }}
                      className="inline-flex items-center gap-1 text-[#76529C] font-semibold hover:underline"
                    >
                      <Check className="w-3 h-3" /> Primary
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(
                          `/api/admin/products/${photoModalProduct.id}/images/${img.id}`,
                          { method: 'DELETE', token }
                        );
                        await onRefresh();
                        const refreshed = await apiRequest('/api/admin/products', { token });
                        setPhotoModalProduct(
                          (refreshed.products || []).find((p) => p.id === photoModalProduct.id) || null
                        );
                      }}
                      className="text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
