import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin' },
];

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (e: React.MouseEvent, route: PageRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DBCB]">
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(e) => handleLink(e, 'home')}
          className="font-serif text-2xl md:text-[26px] font-semibold tracking-tight text-[#1C1410] whitespace-nowrap shrink-0"
        >
          {RESTAURANT_INFO.name}
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = currentRoute === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleLink(e, link.id)}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  active
                    ? 'text-[#1C1410] border-[#9A5A12]'
                    : 'text-[#615246] border-transparent hover:text-[#1C1410] hover:border-[#E5DBCB]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={(e) => handleLink(e, 'reservations')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#1C1410] text-[#FAF7F2] text-xs font-medium tracking-wide hover:bg-[#9A5A12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reserve a Table
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1410] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5DBCB] bg-[#FAF7F2] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active = currentRoute === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleLink(e, link.id)}
                aria-current={active ? 'page' : undefined}
                className={`py-3 text-sm font-medium border-b border-[#E5DBCB]/60 last:border-b-0 ${
                  active ? 'text-[#9A5A12]' : 'text-[#231A14]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={(e) => handleLink(e, 'reservations')}
            className="mt-3 w-full py-3 bg-[#1C1410] text-[#FAF7F2] text-sm font-medium hover:bg-[#9A5A12] transition-colors cursor-pointer"
          >
            Reserve a Table
          </button>
        </nav>
      )}
    </header>
  );
}
