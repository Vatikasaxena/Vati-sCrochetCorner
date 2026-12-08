import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { BRAND } from '../utils/constants';

const StoreContext = createContext(null);

const DEFAULT_CONFIG = {
  brandName: BRAND.name,
  tagline: BRAND.tagline,
  logoUrl: null,
  bannerUrl: null,
  whatsappNumber: BRAND.whatsappNumber,
  upiId: '7983312467@ybl',
  upiPayeeName: "Vati's Crochet Corner",
  shippingMode: 'free',
  shippingPercentage: 10,
  defaultDeliveryChargeInr: 0,
  freeDeliveryThresholdInr: 799,
  currencyCode: 'INR',
  currencySymbol: '₹',
  taxRatePercent: 0,
  announcementText: 'Handmade With Love, Crafted With Care — FREE Shipping on All Orders!',
  enableOnlinePayment: true,
  paymentSettings: {
    onlinePaymentEnabled: true,
    codEnabled: false,
    upiQrEnabled: true,
    paymentGateway: 'razorpay',
    razorpayConfigured: false,
    razorpayKeyId: null,
  },
  policies: {
    returnPolicy: '',
    refundPolicy: '',
    privacyPolicy: '',
    termsConditions: '',
  },
  social: {
    phone: BRAND.phone,
    email: BRAND.email,
    youtube: BRAND.social.youtube,
    facebook: BRAND.social.facebook,
    instagram: BRAND.social.instagram,
  },
};

export function StoreProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [configLoaded, setConfigLoaded] = useState(false);

  const refreshConfig = async () => {
    try {
      const data = await apiRequest('/api/config');
      setConfig({ ...DEFAULT_CONFIG, ...data });
    } catch {
      // Keep fallback defaults if offline
    } finally {
      setConfigLoaded(true);
    }
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  return (
    <StoreContext.Provider value={{ config, configLoaded, refreshConfig }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
