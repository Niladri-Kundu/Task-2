import { PageRoute } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { buildWhatsAppOrderUrl } from '../utils/restaurantLogic';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const nav = (e: React.MouseEvent, route: PageRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="bg-[#1C1410] text-[#EDE5D8] border-t border-[#2C211A]">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <p className="font-serif text-3xl font-semibold text-[#FAF7F2] mb-3">
            {RESTAURANT_INFO.name}
          </p>
          <p className="text-sm text-[#C8BCAE] leading-relaxed max-w-sm">
            {RESTAURANT_INFO.address}
          </p>
          <p className="text-sm text-[#C8BCAE] mt-2">{RESTAURANT_INFO.hoursSummary}</p>
        </div>

        <div className="md:col-span-3">
          <p className="text-xs font-medium tracking-wider text-[#C98A32] mb-4">Explore</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href="#home" onClick={(e) => nav(e, 'home')} className="hover:text-white transition-colors">
                Home
              </a>
            </li>
            <li>
              <a href="#menu" onClick={(e) => nav(e, 'menu')} className="hover:text-white transition-colors">
                Menu
              </a>
            </li>
            <li>
              <a
                href="#reservations"
                onClick={(e) => nav(e, 'reservations')}
                className="hover:text-white transition-colors"
              >
                Reservations
              </a>
            </li>
            <li>
              <a href="#about" onClick={(e) => nav(e, 'about')} className="hover:text-white transition-colors">
                About
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => nav(e, 'contact')} className="hover:text-white transition-colors">
                Contact
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="text-xs font-medium tracking-wider text-[#C98A32] mb-4">Reservations & Orders</p>
          <p className="text-sm text-[#FAF7F2] font-mono tabular-nums mb-1">{RESTAURANT_INFO.phone}</p>
          <p className="text-sm text-[#C8BCAE] mb-5">{RESTAURANT_INFO.email}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('reservations')}
              className="px-4 py-2.5 bg-[#C98A32] text-[#1C1410] text-xs font-semibold hover:bg-[#FAF7F2] transition-colors cursor-pointer"
            >
              Reserve a Table
            </button>
            <a
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 border border-[#615246] text-[#FAF7F2] text-xs font-medium hover:border-[#C98A32] transition-colors"
            >
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#2C211A]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A69888]">
          <span>© {new Date().getFullYear()} {RESTAURANT_INFO.name}, Mumbai.</span>
          <a
            href="#admin"
            onClick={(e) => nav(e, 'admin')}
            className="hover:text-[#FAF7F2] transition-colors"
          >
            Staff Console
          </a>
        </div>
      </div>
    </footer>
  );
}
