import { Link } from 'react-router-dom';
import { Heart, Sparkles, Palette, Award, Store, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import { LavenderSprig } from '../components/FloralDecorations';
import { BRAND } from '../utils/constants';

const PILLARS = [
  {
    icon: Heart,
    title: 'Handmade Products',
    desc: 'Every single keychain, scrunchie, rubber band, and floral hair accessory is crocheted entirely by hand—never factory-made.',
  },
  {
    icon: Sparkles,
    title: 'Unique Designs',
    desc: 'From delicate five-petal blossoms to ruffled cloud scrunchies, our patterns balance timeless elegance with everyday charm.',
  },
  {
    icon: Palette,
    title: 'Customisation Options',
    desc: 'Match your favourite pastel shade, outfit colour, or gift hamper palette. We love creating bespoke colour combinations.',
  },
  {
    icon: Award,
    title: 'Carefully Crafted',
    desc: 'We inspect every stitch, weave in ends neatly, and pair soft yarns with durable clasps and hair-safe elastics.',
  },
  {
    icon: Store,
    title: 'Small Creative Business',
    desc: "Supporting Vati's Crochet Corner means supporting an independent woman-led creative studio crafting with heart.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <SEO
        title="About Us — Our Story"
        description="Learn the story behind Vati's Crochet Corner — a small handmade crochet business creating keychains, scrunchies, hair accessories, and custom gifts with love."
      />

      {/* Story Hero */}
      <section className="rounded-[2rem] lavender-hero-gradient border border-[#E6D9F5] p-8 sm:p-14 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E6D9F5] text-xs font-semibold text-[#76529C]">
            <LavenderSprig className="w-4 h-4" />
            <span>Our Story</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#39313F] leading-tight">
            Stitched Slowly With Love, Creativity &amp; Care
          </h1>
          <p className="text-base text-[#6E6278] leading-relaxed">
            Welcome to <strong>{BRAND.name}</strong>! What began as a quiet love for turning simple
            strands of pastel yarn into delicate floral keepsakes has blossomed into a boutique
            handmade crochet studio.
          </p>
          <p className="text-base text-[#6E6278] leading-relaxed">
            Whether it&apos;s a dainty floral keychain clipped onto your favourite bag, a cloud-soft
            lavender scrunchie that treats your hair gently, or a custom gift set crafted for someone
            special, every creation carries hours of patience, joy, and attention to detail.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#76529C] hover:bg-[#5B3D7B] text-white text-sm font-semibold transition-colors"
            >
              Explore Our Collection <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#B69AD8] text-[#76529C] hover:bg-[#F4EEFB] text-sm font-semibold transition-colors"
            >
              Request Custom Piece
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-white/90 border border-[#E6D9F5] p-8 shadow-lavender text-center space-y-4">
            <LavenderSprig className="w-16 h-16 mx-auto text-[#76529C]" />
            <p className="font-display text-3xl italic font-semibold text-[#76529C]">
              &ldquo;{BRAND.tagline}&rdquo;
            </p>
            <p className="text-sm text-[#6E6278]">
              Every order is personally checked, packed in lavender-inspired wrapping, and prepared
              to bring a smile the moment it arrives.
            </p>
          </div>
        </div>
      </section>

      {/* Five Highlights */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#76529C]">
            What Defines Us
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#39313F] mt-1">
            Crafted Differently, Crafted Personally
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-7 border border-[#E6D9F5] shadow-soft hover:shadow-card transition-shadow"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F4EEFB] text-[#76529C] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#39313F] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#6E6278] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
