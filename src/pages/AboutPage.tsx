import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS, IMAGES, RESTAURANT_INFO } from '../data/restaurantData';

export function AboutPage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const activePhoto = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <div>
      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Our Story</p>
            <h1 className="font-serif text-4xl md:text-6xl font-semibold text-[#1C1410] mb-6">
              Twenty Years of Royal Embers in Mumbai
            </h1>
            <p className="text-sm md:text-base text-[#615246] leading-relaxed mb-4">
              Opened on Pali Hill in 2004, {RESTAURANT_INFO.name} began with one goal: to bring the patient craft of North Indian royal court kitchens to Bandra West without shortcuts.
            </p>
            <p className="text-sm md:text-base text-[#615246] leading-relaxed">
              Our brass-clad clay tandoors stay lit twelve hours a day. By dawn, slow-simmered lentils rest gently over fading embers; by dusk, skewers of saffron-glazed lamb and hand-stretched breads leave the pit blistering straight to your table.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden bg-[#E5DBCB]">
            <img
              src={IMAGES.interior}
              alt="Inside Shahi Pakwaan dining room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Chef Profile */}
      <section className="bg-[#F2ECE1] border-y border-[#E5DBCB]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-20 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="md:col-span-5 aspect-[3/4] max-w-md w-full mx-auto overflow-hidden bg-[#2C211A]">
            <img
              src={IMAGES.chef}
              alt="Executive Master Chef Vikram Rathore beside the copper-clad tandoor"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Chef Profile</p>
            <h2 className="font-serif text-3xl md:text-5xl font-semibold text-[#1C1410] mb-2">
              Chef Vikram Rathore
            </h2>
            <p className="text-sm font-medium text-[#615246] mb-6">
              Executive Master Chef · Keeper of the Clay Ovens
            </p>
            <p className="text-sm md:text-base text-[#231A14]/85 leading-relaxed mb-4">
              Trained under third-generation khansamas in Lucknow and Old Delhi before returning to Mumbai, Chef Vikram oversees every spice blend toasted in our kitchen.
            </p>
            <p className="text-sm md:text-base text-[#615246] leading-relaxed">
              His signature approach relies on restraint: green cardamom over heavy chili heat, cultured ghee brushed lightly at service, and precise live-fire timing so every dish arrives smoky, tender, and unmistakable.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery with Lightbox */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <div className="pb-8 border-b border-[#E5DBCB] mb-10">
          <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Gallery</p>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold text-[#1C1410]">
            Inside the Kitchen & Table
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              aria-label={`Open gallery photo: ${item.title}`}
              className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E5DBCB] mb-3">
                <img
                  src={item.src}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              </div>
              <p className="font-serif text-xl font-semibold text-[#1C1410]">{item.title}</p>
              <p className="text-xs text-[#615246] mt-0.5 line-clamp-2">{item.caption}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#1C1410]/95 flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Close gallery lightbox"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-11 h-11 inline-flex items-center justify-center text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
            }}
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            className="max-w-4xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-black/40 mb-4">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-[#FAF7F2]">
              <div>
                <h3 className="font-serif text-2xl font-semibold">{activePhoto.title}</h3>
                <p className="text-sm text-[#C8BCAE] mt-1">{activePhoto.caption}</p>
              </div>
              <span className="font-mono text-xs text-[#C98A32] tabular-nums shrink-0">
                {lightboxIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length);
            }}
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
