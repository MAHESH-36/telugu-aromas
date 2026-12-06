import { ArrowRight, QrCode } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedMenu';
import type { RestaurantSettings, RestaurantTable } from '../types/restaurant';

interface HeroBannerProps {
  activeTable: string;
  tables: RestaurantTable[];
  onSelectTable: (code: string) => void;
  onExploreMenu: () => void;
  settings: RestaurantSettings;
}

export function HeroBanner({
  activeTable,
  tables,
  onSelectTable,
  onExploreMenu,
  settings,
}: HeroBannerProps) {
  return (
    <section className="mx-auto max-w-7xl px-3 pt-3 pb-3 sm:px-6 md:pt-6 md:pb-8 lg:px-8 lg:pt-10">
      <div className="grid grid-cols-1 items-stretch gap-4 md:gap-8 lg:grid-cols-12">
        {/* Main Outlet & Table Card: Compact Swiggy-style header card on mobile, editorial card on desktop */}
        <div className="flex flex-col justify-between gap-3 md:gap-6 rounded-2xl border border-[#33231D]/12 bg-white p-3.5 sm:p-6 lg:col-span-6 lg:p-10 shadow-xs md:shadow-none">
          <div className="flex items-start justify-between gap-3 md:block">
            <div className="min-w-0 flex-1 space-y-1 md:space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#6B554B]">
                <span className="font-semibold text-[#641E16]">{settings.outletName}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.openingHours}</span>
              </div>

              <h1 className="font-display text-xl font-bold tracking-tight text-[#33231D] sm:text-3xl lg:text-5xl text-balance leading-[1.15]">
                Welcome to {settings.restaurantName}!
              </h1>

              <p className="text-xs sm:text-base lg:text-lg text-[#33231D]/80 leading-snug md:leading-relaxed max-w-xl line-clamp-2 md:line-clamp-none">
                Explore our authentic Andhra flavours — freshly griddled tiffins, signature ghee karam dosas, and slow-cooked aromatic biryanis prepared to order.
              </p>
            </div>

            {/* Compact Swiggy-style restaurant thumbnail shown only on mobile */}
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#33231D]/12 bg-[#33231D] md:hidden">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Telugu Aromas Andhra feast"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2.5 md:space-y-4 md:pt-4 border-t border-[#33231D]/10">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-[#6B554B]">
                  Detected Table from QR
                </p>
                <p
                  className="font-display text-lg sm:text-2xl font-bold text-[#641E16] tabular-nums"
                  data-testid="detected-table-badge"
                >
                  Your Table: {activeTable}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <label htmlFor="table-qr-select" className="sr-only">
                  Switch table QR preview
                </label>
                <QrCode className="h-4 w-4 text-[#641E16]" aria-hidden="true" />
                <select
                  id="table-qr-select"
                  value={activeTable}
                  onChange={(e) => onSelectTable(e.target.value)}
                  className="rounded-lg border border-[#33231D]/20 bg-[#FFF8ED] px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-medium text-[#33231D] focus:border-[#641E16] focus:outline-none"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.tableCode}>
                      Table {t.tableCode} ({t.seatingCapacity} seats)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hidden md:flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex items-center gap-2 rounded-lg bg-[#641E16] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A140E] whitespace-nowrap shrink-0"
              >
                <span>Browse Menu</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#6B554B]">
                No sign-up required · Order directly from your table
              </span>
            </div>
          </div>
        </div>

        {/* Right Hero Photography — visible on tablet/desktop */}
        <div className="hidden md:block relative overflow-hidden rounded-2xl border border-[#33231D]/12 bg-[#33231D] lg:col-span-6 min-h-[260px]">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Telugu Aromas authentic Andhra feast on banana leaf with dosa and biryani"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#33231D]/92 via-[#33231D]/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <p className="text-xs font-medium text-[#D4A64A]">
              Chintal Outlet · Authentic Andhra Kitchen
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-balance">
              Traditional Banana-Leaf Hospitality &amp; Handcrafted Spice Blends
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
