import { useEffect } from 'react';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://vatiscrochetcorner.vercel.app').replace(/\/+$/, '');
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const DEFAULT_DESCRIPTION =
  "Handmade With Love, Crafted With Care. Shop handmade crochet keychains, scrunchies, hair accessories, rubber bands, and custom crochet gifts from Vati's Crochet Corner.";

export default function SEO({
  title,
  description,
  keywords,
  image,
  type = 'website',
  noIndex = false,
  structuredData,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Vati's Crochet Corner`
      : "Vati's Crochet Corner | Handmade Crochet Products, Scrunchies & Keychains";
    document.title = fullTitle;

    const setMeta = (selector, attr, attrValue, content) => {
      if (!content) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalUrl = `${SITE_URL}${window.location.pathname}`;
    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    const desc = description || DEFAULT_DESCRIPTION;
    const ogImage = image || DEFAULT_OG_IMAGE;

    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    if (keywords) {
      setMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    }

    // Open Graph (WhatsApp, Facebook, Instagram, LinkedIn)
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', "Vati's Crochet Corner");
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);

    // Twitter / X Card
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    const scriptId = 'vcc-json-ld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, keywords, image, type, noIndex, structuredData]);

  return null;
}
