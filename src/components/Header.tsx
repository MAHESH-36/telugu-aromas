import { ShoppingBag } from 'lucide-react';
import type { RestaurantSettings } from '../types/restaurant';

export type ActiveView = 'menu' | 'orders' | 'admin';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onScrollToSection: (sectionId: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  settings: RestaurantSettings;
}

export function Header({
  activeView,
  onNavigate,
  onScrollToSection,
  cartCount,
  onOpenCart,
  settings,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#33231D]/12 bg-[#FFF8ED]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-8 sm:px-6 sm:py-3 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641E16]"
        >
          {settings.logoImageUrl && (
            <img
              src={settings.logoImageUrl}
              alt={`${settings.restaurantName} logo`}
              referrerPolicy="no-referrer"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-md object-cover border border-[#33231D]/15"
            />
          )}
          <span className="font-display text-base font-bold tracking-tight text-[#641E16] sm:text-xl">
            {settings.restaurantName}
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#33231D]/80"
        >
          <button
            type="button"
            onClick={() => {
              onNavigate('menu');
              onScrollToSection('menu-catalog');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#641E16] ${
              activeView === 'menu' ? 'text-[#641E16] font-semibold underline decoration-[#D4A64A] decoration-2 underline-offset-4' : ''
            }`}
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('menu');
              onScrollToSection('todays-specials');
            }}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#641E16]"
          >
            Specials
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#641E16] ${
              activeView === 'orders' ? 'text-[#641E16] font-semibold underline decoration-[#D4A64A] decoration-2 underline-offset-4' : ''
            }`}
          >
            My Order
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#641E16] ${
              activeView === 'admin' ? 'text-[#641E16] font-semibold underline decoration-[#D4A64A] decoration-2 underline-offset-4' : ''
            }`}
          >
            Admin Portal
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="md:hidden px-2 py-1.5 text-xs font-medium text-[#33231D] hover:text-[#641E16] whitespace-nowrap shrink-0"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="md:hidden px-2 py-1.5 text-xs font-medium text-[#33231D] hover:text-[#641E16] whitespace-nowrap shrink-0"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#641E16] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A140E] sm:gap-2 sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641E16]"
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-[#D4A64A]" data-testid="header-cart-count">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
