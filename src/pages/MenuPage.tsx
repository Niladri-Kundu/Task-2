import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MenuCategory, MenuItem } from '../types';
import { CATEGORY_LABELS } from '../data/restaurantData';
import { filterMenuItems, formatINR } from '../utils/restaurantLogic';
import { DietaryMark, SpiceIndicator } from '../components/DietaryMark';

interface MenuPageProps {
  menuItems: MenuItem[];
  loading: boolean;
}

export function MenuPage({ menuItems, loading }: MenuPageProps) {
  const [category, setCategory] = useState<MenuCategory>('starters');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const filteredItems = useMemo(
    () => filterMenuItems(menuItems, { category, searchQuery, vegOnly }),
    [menuItems, category, searchQuery, vegOnly],
  );

  const isSearching = searchQuery.trim().length > 0;

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Kitchen Ledger</p>
        <h1 className="font-serif text-4xl md:text-6xl font-semibold text-[#1C1410] mb-4">
          Our Tandoor Menu
        </h1>
        <p className="text-sm md:text-base text-[#615246] leading-relaxed">
          All dishes are prepared fresh over charcoal to order. Prices exclude applicable taxes.
        </p>
      </div>

      {/* Category Tabs & Filters */}
      <div className="sticky top-16 md:top-20 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-y border-[#E5DBCB] py-4 mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {CATEGORY_LABELS.map((tab) => {
            const active = !isSearching && category === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setCategory(tab.id);
                  if (isSearching) setSearchQuery('');
                }}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'text-[#615246] hover:text-[#1C1410] hover:bg-[#F2ECE1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="menu-search" className="sr-only">
              Search menu items
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#615246] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="menu-search"
              type="text"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes or spices..."
              className="w-full pl-9 pr-8 py-2 bg-white border border-[#E5DBCB] text-sm text-[#231A14] placeholder:text-[#8E7F71] focus:border-[#9A5A12] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#615246] hover:text-[#1C1410] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={vegOnly}
            onClick={() => setVegOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 border text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              vegOnly
                ? 'bg-[#1E6B3A] border-[#1E6B3A] text-white'
                : 'bg-white border-[#E5DBCB] text-[#231A14] hover:border-[#1E6B3A]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-3 h-3 border inline-flex items-center justify-center ${
                vegOnly ? 'border-white' : 'border-[#1E6B3A]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${vegOnly ? 'bg-white' : 'bg-[#1E6B3A]'}`}
              />
            </span>
            Veg only
          </button>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#615246] mb-6">
        <span>
          {isSearching
            ? `Showing ${filteredItems.length} result${filteredItems.length === 1 ? '' : 's'} for “${searchQuery.trim()}”`
            : `${CATEGORY_LABELS.find((c) => c.id === category)?.label} · ${filteredItems.length} item${filteredItems.length === 1 ? '' : 's'}`}
          {vegOnly ? ' · Vegetarian only' : ''}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-12">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="border-b border-[#E5DBCB] pb-6 animate-pulse">
              <div className="h-5 w-48 bg-[#E5DBCB] mb-3" />
              <div className="h-4 w-full bg-[#EFE8DC] mb-2" />
              <div className="h-4 w-2/3 bg-[#EFE8DC]" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 text-center border border-[#E5DBCB] bg-[#F2ECE1]/50 px-6">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1410] mb-2">
            No dishes match your filter
          </h2>
          <p className="text-sm text-[#615246] mb-6">
            Try clearing your search or turning off the vegetarian filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setVegOnly(false);
            }}
            className="px-5 py-2.5 bg-[#1C1410] text-[#FAF7F2] text-sm font-medium hover:bg-[#9A5A12] transition-colors cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div
          data-testid="menu-items-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8"
        >
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className={`pb-7 border-b border-[#E5DBCB] flex flex-col justify-between ${
                !item.available ? 'opacity-60' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DietaryMark isVeg={item.isVeg} showLabel={false} />
                    <h2 className="font-serif text-2xl font-semibold text-[#1C1410] leading-tight">
                      {item.name}
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-medium text-[#1C1410] tabular-nums shrink-0 pt-1">
                    {formatINR(item.price)}
                  </span>
                </div>

                <p className="text-sm text-[#615246] leading-relaxed mb-3 pl-6">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#615246] pl-6">
                <span>{item.isVeg ? 'Vegetarian' : 'Non-Veg'}</span>
                <span aria-hidden="true">·</span>
                <SpiceIndicator level={item.spiceLevel} />
                {isSearching && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{item.category}</span>
                  </>
                )}
                {item.isSignature && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9A5A12] font-medium">Signature</span>
                  </>
                )}
                {!item.available && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9B2226] font-medium">Sold out</span>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
