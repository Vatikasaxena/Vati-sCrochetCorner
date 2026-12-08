import { useEffect } from 'react';

export default function SEO({
  title,
  description,
  keywords,
  image,
  type = 'website',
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

    const desc =
      description ||
      "Handmade With Love, Crafted With Care. Shop handmade crochet keychains, scrunchies, hair accessories, rubber bands, and custom crochet gifts from Vati's Crochet Corner.";

    setMeta('meta[name="description"]', 'name', 'description', desc);
    if (keywords) {
      setMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    }
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', window.location.href);
    if (image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    }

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
  }, [title, description, keywords, image, type, structuredData]);

  return null;
}
