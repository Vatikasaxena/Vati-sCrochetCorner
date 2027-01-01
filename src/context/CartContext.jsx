import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../utils/api';
import { useStore } from './StoreContext';
import { calculateShippingCharge } from '../utils/constants';

const CartContext = createContext(null);

function mapServerCartItems(serverItems) {
  return (serverItems || []).map((row) => {
    const product = row.product || {};
    const variant =
      row.variant ||
      product.variants?.find((v) => Number(v.id) === Number(row.variant_id)) ||
      null;
    const primaryImage =
      product.images?.find((img) => img.is_primary)?.image_url ||
      product.images?.[0]?.image_url ||
      null;
    const variantImage = variant
      ? product.images?.find((img) => Number(img.variant_id) === Number(variant.id))?.image_url ||
        variant.image_url ||
        null
      : null;
    const overridePrice = Number(variant?.price_override_inr || 0);
    const unitPrice = overridePrice > 0 ? overridePrice : Number(product.price_inr || 0);
    const stockLimit = variant
      ? Math.min(Number(product.stock_quantity || 0), Number(variant.stock_quantity ?? product.stock_quantity ?? 0))
      : Number(product.stock_quantity || 0);

    return {
      id: row.id,
      key: String(row.id),
      product_id: row.product_id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      price_inr: unitPrice,
      stock_quantity: stockLimit,
      size_label: variant?.size_label || product.size_label,
      image_url: variantImage || primaryImage,
      variant_id: variant?.id || row.variant_id || null,
      selected_color: row.selected_color || variant?.color_name || product.primary_color || 'As Shown',
      quantity: Number(row.quantity || 1),
      custom_note: row.custom_note || '',
    };
  });
}

export function CartProvider({ children }) {
  const { config } = useStore();
  const [items, setItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartError, setCartError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await apiRequest('/api/cart');
      setItems(mapServerCartItems(res.items));
    } catch {
      // Keep current state on transient network failure
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, options = {}) => {
    const {
      quantity = 1,
      selectedColor = product.variants?.[0]?.color_name || product.primary_color || 'As Shown',
      variantId = product.variants?.[0]?.id || null,
      customNote = '',
      openDrawer = true,
    } = options;

    setCartError('');
    try {
      await apiRequest('/api/cart', {
        method: 'POST',
        body: {
          product_id: product.id,
          variant_id: variantId,
          selected_color: selectedColor,
          quantity,
          custom_note: customNote || null,
        },
      });
      await fetchCart();
      if (openDrawer) setDrawerOpen(true);
      return true;
    } catch (err) {
      setCartError(err.message);
      if (openDrawer) setDrawerOpen(true);
      return false;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    setCartError('');
    const qty = Math.max(1, Math.min(50, Number(quantity || 1)));
    try {
      await apiRequest(`/api/cart/${cartItemId}`, {
        method: 'PUT',
        body: { quantity: qty },
      });
      await fetchCart();
    } catch (err) {
      setCartError(err.message);
    }
  };

  const removeFromCart = async (cartItemId) => {
    setCartError('');
    try {
      await apiRequest(`/api/cart/${cartItemId}`, { method: 'DELETE' });
      await fetchCart();
    } catch (err) {
      setCartError(err.message);
    }
  };

  const clearCart = async () => {
    setItems([]);
    await fetchCart();
  };

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, it) => sum + Number(it.quantity), 0);
    const subtotal = items.reduce((sum, it) => sum + Number(it.price_inr) * Number(it.quantity), 0);
    const threshold = Number(config.freeDeliveryThresholdInr ?? 799);
    const deliveryCharge = calculateShippingCharge(subtotal, config);
    const taxRate = Number(config.taxRatePercent || 0);
    const estimatedTax = Number(((subtotal * taxRate) / 100).toFixed(2));
    const total = Number((subtotal + deliveryCharge + estimatedTax).toFixed(2));
    const freeShippingRemaining =
      config.shippingMode === 'free' || threshold <= 0 ? 0 : Math.max(0, threshold - subtotal);
    return { itemCount, subtotal, deliveryCharge, estimatedTax, total, freeShippingRemaining };
  }, [items, config]);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        cartError,
        setCartError,
        drawerOpen,
        setDrawerOpen,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        storeConfig: config,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
