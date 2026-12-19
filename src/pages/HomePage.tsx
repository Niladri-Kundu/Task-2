import { ArrowRight, MapPin, Clock, MessageCircle } from 'lucide-react';
import { MenuItem, PageRoute } from '../types';
import { GUEST_REVIEWS, IMAGES, RESTAURANT_INFO } from '../data/restaurantData';
import { buildWhatsAppOrderUrl, formatINR } from '../utils/restaurantLogic';
import { DietaryMark, SpiceIndicator } from '../components/DietaryMark';

interface HomePageProps {
  menuItems: MenuItem[];
  onNavigate: (route: PageRoute) => void;
}

export function HomePage({ menuItems, onNavigate }: HomePageProps) {
  const signatureDishes = menuItems.filter((item) => item.isSignature).slice(0, 3);

  return (
    <div>
      {/* Full-Width Hero */}
      <section className="relative bg-[#1C1410] text-[#FAF7F2] min-h-[560px] lg:min-h-[640px] flex items-end overflow-hidden">
        <img
          src={IMAGES.hero}
          alt="Shahi Pakwaan candlelit tandoor feast with lamb seekh kebabs, tandoori chicken, and garlic naan"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1C1410]/92 via-[#1C1410]/55 to-[#1C1410]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#1C1410]/82 via-[#1C1410]/38 to-transparent"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 md:px-8 pt-28 pb-12 md:pb-16">
          <p className="text-xs md:text-sm tracking-wide text-[#E5B86E] mb-3 font-medium">
            {RESTAURANT_INFO.neighborhood} · Est. 2004
          </p>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.06] font-semibold text-[#FAF7F2] max-w-3xl mb-5">
            Royal Shahi Tandoors, Roasted Over Live Charcoal
          </h1>
          <p className="text-base md:text-lg text-[#EAE1D3] max-w-xl leading-relaxed mb-8">
            Slow-marinated heritage kebabs, overnight black dal, and blistered clay-oven breads served nightly on Pali Hill.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mb-10">
            <button
              type="button"
              onClick={() => onNavigate('reservations')}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C98A32] text-[#1C1410] text-sm font-semibold hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve a table
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#FAF7F2]/50 bg-[#1C1410]/45 backdrop-blur-xs text-[#FAF7F2] text-sm font-medium hover:bg-[#FAF7F2]/15 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Order on WhatsApp
            </a>
          </div>

          <div className="pt-6 border-t border-[#FAF7F2]/20 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8 text-sm text-[#EAE1D3]">
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E5B86E] shrink-0" />
              <span>{RESTAURANT_INFO.hoursSummary}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E5B86E] shrink-0" />
              <span>{RESTAURANT_INFO.address}</span>
            </span>
          </div>
        </div>
      </section>

      {/* 3 Signature Dishes */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5DBCB]">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">From the Clay Oven</p>
            <h2 className="font-serif text-3xl md:text-5xl font-semibold text-[#1C1410]">
              Signature Dishes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1410] hover:text-[#9A5A12] transition-colors self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            View full menu ({menuItems.length} dishes)
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {signatureDishes.map((dish) => (
            <article key={dish.id} className="group flex flex-col h-full">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E5DBCB] mb-5">
                {dish.image ? (
                  <img
                    src={dish.image}
                    alt={dish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#2C211A] text-[#FAF7F2] font-serif text-2xl px-6 text-center">
                    {dish.name}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-[#615246] mb-2">
                <DietaryMark isVeg={dish.isVeg} />
                <span aria-hidden="true">·</span>
                <SpiceIndicator level={dish.spiceLevel} />
              </div>

              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1410] leading-snug">
                  {dish.name}
                </h3>
                <span className="font-mono text-sm font-medium text-[#1C1410] tabular-nums shrink-0">
                  {formatINR(dish.price)}
                </span>
              </div>

              <p className="text-sm text-[#615246] leading-relaxed flex-1">
                {dish.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Atmospheric Heritage Split */}
      <section className="bg-[#F2ECE1] border-y border-[#E5DBCB]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 overflow-hidden bg-[#E5DBCB] aspect-[16/10] lg:aspect-auto">
            <img
              src={IMAGES.interior}
              alt="Shahi Pakwaan sandstone and fluted teak dining room in Bandra West"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Our House</p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#1C1410] mb-5">
              Slow Fires, Brass Lanterns & Bandra Hospitality
            </h2>
            <p className="text-sm md:text-base text-[#615246] leading-relaxed mb-6">
              Every morning begins before dawn as our master ustads fire three hand-built clay tandoors with seasoned babul charcoal. We grind whole Kashmiri spices in small batches and rest every marinade overnight for depth without heaviness.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1410] border-b border-[#9A5A12] pb-1 hover:text-[#9A5A12] transition-colors cursor-pointer"
              >
                Read our story
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-sm font-medium text-[#615246] hover:text-[#1C1410] transition-colors cursor-pointer"
              >
                Directions & Contact
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Reviews */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-24">
        <div className="pb-8 border-b border-[#E5DBCB]">
          <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Guest Voices</p>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold text-[#1C1410]">
            Loved Around Mumbai
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {GUEST_REVIEWS.map((review) => (
            <blockquote key={review.id} className="flex flex-col h-full justify-between">
              <p className="font-serif text-xl md:text-[22px] italic text-[#231A14] leading-relaxed mb-6">
                “{review.quote}”
              </p>
              <footer className="pt-4 border-t border-[#E5DBCB] text-xs text-[#615246]">
                <p className="text-sm font-semibold text-[#1C1410]">{review.name}</p>
                <p className="mt-0.5">
                  {review.role} · Ordered {review.dish}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
