import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, ShoppingBag, X } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { CartDrawer } from './components/CartDrawer';
import { FoodCard } from './components/FoodCard';
import { FoodDetailModal } from './components/FoodDetailModal';
import { Header, type ActiveView } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { OrderTrackingPayment } from './components/OrderTrackingPayment';
import { FOOD_CATEGORIES } from './data/seedMenu';
import { useRestaurantStore } from './hooks/useRestaurantStore';
import type { CategoryName, FoodItem, PortionType } from './types/restaurant';
import {
  calculateCartItemCount,
  calculateCartTotal,
  filterFoodItems,
  formatINR,
  getFirstAvailablePortion,
} from './utils/menuLogic';

export default function App() {
  const store = useRestaurantStore();

  const [activeView, setActiveView] = useState<ActiveView>('menu');
  const [selectedCategory, setSelectedCategory] = useState<CategoryName | 'All'>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailItem, setDetailItem] = useState<FoodItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const cartCount = calculateCartItemCount(store.cart);
  const cartTotal = calculateCartTotal(store.cart);

  const getDefaultPortionCartQty = (item: FoodItem): number => {
    const firstPortion = getFirstAvailablePortion(item);
    if (!firstPortion) return 0;
    const key = `${item.id}::${firstPortion}`;
    return store.cart.find((c) => c.cartKey === key)?.quantity ?? 0;
  };

  const handleCardQtyChange = (item: FoodItem, portion: PortionType, nextQty: number) => {
    const key = `${item.id}::${portion}`;
    store.changeCartQty(key, nextQty);
  };

  const todaysSpecials = useMemo(
    () => store.menuItems.filter((item) => item.isTodaySpecial && item.available),
    [store.menuItems]
  );

  const popularDishes = useMemo(
    () => store.menuItems.filter((item) => item.isPopular && item.available),
    [store.menuItems]
  );

  const filteredItems = useMemo(
    () => filterFoodItems(store.menuItems, selectedCategory, searchQuery, dietaryFilter),
    [store.menuItems, selectedCategory, searchQuery, dietaryFilter]
  );

  const scrollToSection = (id: string) => {
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const showToast = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 3200);
  };

  const handlePlaceOrder = (notes?: string) => {
    const order = store.placeOrder(notes);
    if (order) {
      setCartOpen(false);
      setActiveView('orders');
      showToast(`Order ${order.orderId} confirmed for Table ${order.tableCode}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] text-[#33231D]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onScrollToSection={scrollToSection}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        settings={store.settings}
      />

      {bannerMessage && (
        <div
          role="status"
          className="mx-auto mt-3 flex max-w-xl items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{bannerMessage}</span>
        </div>
      )}

      <main className={`flex-1 ${activeView === 'menu' && cartCount > 0 ? 'pb-20 md:pb-0' : ''}`}>
        {activeView === 'menu' && (
          <>
            <HeroBanner
              activeTable={store.activeTable}
              tables={store.tables}
              onSelectTable={store.selectTable}
              onExploreMenu={() => scrollToSection('menu-catalog')}
              settings={store.settings}
            />

            {/* Today's Specials: Horizontal swipe rail on mobile (< md), grid on md+ */}
            {todaysSpecials.length > 0 && (
              <section
                id="todays-specials"
                className="mx-auto max-w-7xl px-3 py-4 sm:px-6 md:py-8 lg:px-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 md:border-b md:border-[#33231D]/12 md:pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#33231D] sm:text-2xl md:text-3xl">
                      Today&apos;s Specials &amp; Favourites
                    </h2>
                    <p className="hidden md:block mt-1 text-sm text-[#6B554B]">
                      Signature Andhra delicacies and Chintal outlet guest favourites.
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-[#6B554B] md:hidden">
                    Swipe to explore →
                  </span>
                </div>

                {/* Mobile horizontal Swiggy-style rail */}
                <div className="mt-3 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 md:hidden">
                  {(todaysSpecials.length >= 3 ? todaysSpecials : popularDishes)
                    .slice(0, 6)
                    .map((item) => (
                      <FoodCard
                        key={`special-mobile-${item.id}`}
                        item={item}
                        variant="special-tile"
                        cartQuantity={getDefaultPortionCartQty(item)}
                        onSelectDish={setDetailItem}
                        onQuickAdd={(dish, portion) => {
                          store.addToCart(dish, portion, 1);
                          showToast(`Added ${dish.name} to cart`);
                        }}
                        onChangeCartQty={handleCardQtyChange}
                      />
                    ))}
                </div>

                {/* Desktop / Tablet Grid */}
                <div className="hidden md:mt-6 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
                  {(todaysSpecials.length >= 3 ? todaysSpecials : popularDishes)
                    .slice(0, 6)
                    .map((item) => (
                      <FoodCard
                        key={`special-desktop-${item.id}`}
                        item={item}
                        cartQuantity={getDefaultPortionCartQty(item)}
                        onSelectDish={setDetailItem}
                        onQuickAdd={(dish, portion) => {
                          store.addToCart(dish, portion, 1);
                          showToast(`Added ${dish.name} to cart`);
                        }}
                        onChangeCartQty={handleCardQtyChange}
                      />
                    ))}
                </div>
              </section>
            )}

            {/* Full Food Catalog with Swiggy-style sticky Search & Category Filter */}
            <section
              id="menu-catalog"
              className="mx-auto max-w-7xl px-3 py-4 sm:px-6 md:py-8 lg:px-8 space-y-4 md:space-y-6"
            >
              <div className="sticky top-[53px] sm:top-[61px] md:static z-30 -mx-3 px-3 py-2.5 bg-[#FFF8ED]/95 backdrop-blur-sm border-y border-[#33231D]/10 md:mx-0 md:px-0 md:py-0 md:bg-transparent md:backdrop-blur-none md:border-y-0 md:border-b md:border-[#33231D]/12 md:pb-6 space-y-3">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div className="hidden md:block">
                    <h2 className="font-display text-2xl font-semibold text-[#33231D] sm:text-3xl">
                      Full Restaurant Menu
                    </h2>
                    <p className="mt-1 text-sm text-[#6B554B]">
                      Tap any dish for interactive view, food components, nutrition breakdown, and Single / Double / Family pack options.
                    </p>
                  </div>

                  {/* Search + Dietary Filter */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="relative flex-1 sm:w-72 sm:flex-initial">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B554B]"
                        aria-hidden="true"
                      />
                      <label htmlFor="menu-search" className="sr-only">
                        Search food menu
                      </label>
                      <input
                        id="menu-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search dosa, idly, biryani..."
                        className="w-full rounded-xl md:rounded-lg border border-[#33231D]/20 bg-white py-2 pl-9 pr-8 text-xs sm:text-sm text-[#33231D] placeholder:text-[#6B554B]/70 focus:border-[#641E16] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B554B] hover:text-[#33231D]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div
                      className="inline-flex rounded-xl md:rounded-lg border border-[#33231D]/15 bg-white p-0.5 sm:p-1 shrink-0"
                      role="group"
                      aria-label="Dietary filter"
                    >
                      {(['ALL', 'VEG', 'NON_VEG'] as const).map((diet) => (
                        <button
                          key={diet}
                          type="button"
                          onClick={() => setDietaryFilter(diet)}
                          className={`rounded-lg md:rounded-md px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                            dietaryFilter === diet
                              ? 'bg-[#641E16] text-white'
                              : 'text-[#33231D] hover:bg-[#FFF8ED]'
                          }`}
                        >
                          {diet === 'ALL' ? 'All' : diet === 'VEG' ? 'Veg' : 'Non-Veg'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 8 Category Tabs */}
                <div
                  className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 md:pb-1"
                  role="tablist"
                  aria-label="Food categories"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === 'All'}
                    onClick={() => setSelectedCategory('All')}
                    className={`rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === 'All'
                        ? 'bg-[#641E16] text-white'
                        : 'border border-[#33231D]/15 bg-white text-[#33231D] hover:bg-[#F7EBDC]'
                    }`}
                  >
                    All ({store.menuItems.length})
                  </button>
                  {FOOD_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={selectedCategory === category}
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedCategory === category
                          ? 'bg-[#641E16] text-white'
                          : 'border border-[#33231D]/15 bg-white text-[#33231D] hover:bg-[#F7EBDC]'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between md:hidden">
                <h2 className="font-display text-lg font-bold text-[#33231D]">
                  {selectedCategory === 'All' ? 'Full Menu' : selectedCategory}
                </h2>
                <span className="text-xs font-medium text-[#6B554B] tabular-nums">
                  {filteredItems.length} items
                </span>
              </div>

              {/* Dish List (Swiggy compact horizontal rows on mobile, 2/3-col grid on md+) */}
              {filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-[#33231D]/12 bg-white p-10 text-center space-y-2">
                  <p className="font-display text-lg font-semibold text-[#33231D]">
                    No dishes match your current filter
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setDietaryFilter('ALL');
                      setSearchQuery('');
                    }}
                    className="mt-2 rounded-lg bg-[#641E16] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <FoodCard
                      key={item.id}
                      item={item}
                      cartQuantity={getDefaultPortionCartQty(item)}
                      onSelectDish={setDetailItem}
                      onQuickAdd={(dish, portion) => {
                        store.addToCart(dish, portion, 1);
                        showToast(`Added ${dish.name} to cart`);
                      }}
                      onChangeCartQty={handleCardQtyChange}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'orders' && (
          <OrderTrackingPayment
            orders={store.orders}
            activeTable={store.activeTable}
            settings={store.settings}
            onSubmitUpiPayment={store.submitCustomerUpiPayment}
            onBackToMenu={() => setActiveView('menu')}
          />
        )}

        {activeView === 'admin' &&
          (store.isAdminAuthenticated ? (
            <AdminDashboard
              menuItems={store.menuItems}
              orders={store.orders}
              tables={store.tables}
              settings={store.settings}
              onSaveFood={store.saveFoodItem}
              onQuickUpdateFood={store.quickUpdateMenuItem}
              onImportMenu={store.importMenuItems}
              onResetMenu={store.resetMenuToSeed}
              onDeleteFood={store.deleteFoodItem}
              onUpdatePrices={store.updateFoodPrices}
              onUpdateOrderStatus={store.updateOrderStatus}
              onVerifyOrderPayment={store.verifyOrderPayment}
              onUpdateSettings={store.setSettings}
              onAddTable={store.addTable}
              onLogout={store.logoutAdmin}
            />
          ) : (
            <AdminLogin onLogin={store.loginAdmin} />
          ))}
      </main>

      {/* Swiggy-Style Sticky Floating Mobile Bottom Cart Bar */}
      {activeView === 'menu' && cartCount > 0 && (
        <div
          className="fixed bottom-3 inset-x-3 z-40 md:hidden"
          data-testid="mobile-floating-cart-bar"
        >
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-xl bg-[#641E16] px-4 py-3 text-white shadow-lg"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4 text-[#D4A64A]" aria-hidden="true" />
              <div className="text-left">
                <p className="text-xs font-bold tabular-nums">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatINR(cartTotal)}
                </p>
                <p className="text-[10px] text-white/80">
                  Table {store.activeTable} · Tap to review order
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D4A64A]">
              <span>View Cart</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}

      {/* Clean Restaurant Footer */}
      <footer className="mt-12 border-t border-[#33231D]/12 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-[#6B554B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-[#641E16]">
              {store.settings.restaurantName}
            </p>
            <p>
              {store.settings.address} · {store.settings.contactNumber}
            </p>
          </div>
          <p className="max-w-md sm:text-right">
            Interactive Frontend Prototype running in browser · Complete Java Spring Boot, JPA, MySQL &amp; Thymeleaf source code included in <span className="font-mono text-[#33231D]">/spring-boot-backend</span>.
          </p>
        </div>
      </footer>

      <FoodDetailModal
        item={detailItem}
        items={filteredItems.length > 0 ? filteredItems : store.menuItems}
        activeTable={store.activeTable}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onSelectDish={setDetailItem}
        onClose={() => setDetailItem(null)}
        onAddToCart={(item, portion, qty) => {
          store.addToCart(item, portion, qty);
          showToast(`Added ${qty} × ${item.name} to cart`);
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={store.cart}
        activeTable={store.activeTable}
        onChangeQty={store.changeCartQty}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
