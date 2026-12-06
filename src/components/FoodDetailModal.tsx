import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Layers,
  Minus,
  Plus,
  ShoppingBag,
  Utensils,
  X,
} from 'lucide-react';
import type { FoodItem, PortionType } from '../types/restaurant';
import {
  formatINR,
  getDishStageTheme,
  getFirstAvailablePortion,
  getPortionPrice,
  PORTION_LABELS,
  PORTION_NUTRITION_MULTIPLIER,
  scaleNutritionForPortion,
} from '../utils/menuLogic';

interface FoodDetailModalProps {
  item: FoodItem | null;
  items?: FoodItem[];
  activeTable?: string;
  cartCount?: number;
  onOpenCart?: () => void;
  onSelectDish?: (item: FoodItem) => void;
  onClose: () => void;
  onAddToCart: (item: FoodItem, portion: PortionType, quantity: number) => void;
}

const PORTIONS: PortionType[] = ['SINGLE', 'DOUBLE', 'FAMILY'];

export function FoodDetailModal({
  item,
  items = [],
  activeTable = 'T-05',
  cartCount = 0,
  onOpenCart,
  onSelectDish,
  onClose,
  onAddToCart,
}: FoodDetailModalProps) {
  const [selectedPortion, setSelectedPortion] = useState<PortionType>('SINGLE');
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (item) {
      setSelectedPortion(getFirstAvailablePortion(item) ?? 'SINGLE');
      setQuantity(1);
      setImgError(false);
      setTilt({ x: 0, y: 0 });
    }
  }, [item]);

  const currentIndex = item ? items.findIndex((i) => i.id === item.id) : -1;
  const hasCarousel = items.length > 1 && currentIndex >= 0 && Boolean(onSelectDish);

  const goPrev = () => {
    if (!hasCarousel || !onSelectDish) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelectDish(items[prevIdx]);
  };

  const goNext = () => {
    if (!hasCarousel || !onSelectDish) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelectDish(items[nextIdx]);
  };

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasCarousel) goPrev();
      if (e.key === 'ArrowRight' && hasCarousel) goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!item) return null;

  const theme = getDishStageTheme(item.category);
  const selectedPrice = getPortionPrice(item, selectedPortion);
  const canOrder = item.available && selectedPrice !== null;
  const scaledNutrition = scaleNutritionForPortion(item.nutrition, selectedPortion, quantity);
  const totalMacros = Math.max(
    1,
    scaledNutrition.proteinGrams +
      scaledNutrition.carbsGrams +
      scaledNutrition.fatsGrams +
      scaledNutrition.sugarGrams
  );

  const handleAdd = () => {
    if (!canOrder) return;
    onAddToCart(item, selectedPortion, quantity);
    onClose();
  };

  const handlePlateMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: ny * -10, y: nx * 10 });
  };

  const topComponents = item.components.slice(0, 3);
  const floatingPositions = [
    'sm:-left-4 sm:top-4',
    'sm:-right-4 sm:top-10',
    'sm:-left-2 sm:bottom-6',
  ];

  const surfaceBtnClass = theme.isLightBackdrop
    ? 'border-[#33231D]/20 bg-white/85 text-[#2A1A14] hover:bg-white'
    : 'border-white/20 bg-black/25 text-white hover:bg-black/40';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto transition-colors duration-500"
      style={{ backgroundColor: theme.backdropBg, color: theme.textPrimary }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-detail-title"
      data-testid="immersive-dish-modal"
    >
      {/* Subtle radial spotlight behind stage */}
      <div
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background: `radial-gradient(circle at 68% 34%, ${theme.orbRing} 0%, transparent 56%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        {/* Compact Floating Top Navigation Bar (inspired by reel layout) */}
        <header className="sticky top-3 z-20 flex items-center justify-between gap-1.5 rounded-2xl border border-black/10 bg-white/95 px-2.5 py-2 text-[#33231D] shadow-lg backdrop-blur-md sm:gap-2 sm:px-4">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#33231D] transition-colors hover:bg-[#FFF8ED]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>

            <span className="hidden h-4 w-px bg-[#33231D]/15 sm:inline-block" aria-hidden="true" />

            <span className="hidden text-xs font-medium text-[#6B554B] sm:inline">
              Table <strong className="font-mono text-[#641E16]">{activeTable}</strong>
            </span>
          </div>

          {/* Dish Carousel Controls */}
          {hasCarousel && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous dish"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#33231D]/15 text-[#33231D] transition-colors hover:bg-[#FFF8ED]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-1.5 font-mono text-[11px] font-semibold text-[#6B554B] tabular-nums">
                {currentIndex + 1}/{items.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next dish"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#33231D]/15 text-[#33231D] transition-colors hover:bg-[#FFF8ED]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
            {onOpenCart && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#641E16] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A140E] sm:px-3"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">Cart ({cartCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dish details"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#33231D]/15 text-[#33231D] transition-colors hover:bg-[#FFF8ED]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Animated Dish Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 space-y-6 sm:mt-5"
          >
            {/* HERO SHOWCASE: Left Editorial Copy + Right 3D Floating Plate */}
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left Column */}
              <div className="space-y-5 lg:col-span-6">
                <div
                  className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: theme.textMuted }}
                >
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.dietary === 'VEG' ? 'Pure Veg' : 'Non-Veg'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.available ? 'Available Now' : 'Currently Sold Out'}</span>
                </div>

                <div className="space-y-3">
                  <h2
                    id="dish-detail-title"
                    className="font-display text-4xl font-bold tracking-tight leading-[1.03] sm:text-5xl lg:text-6xl text-balance"
                  >
                    {item.name}
                  </h2>
                  <p
                    className="font-display text-lg font-medium italic sm:text-xl"
                    style={{ color: theme.textMuted }}
                  >
                    {item.tagline}
                  </p>
                </div>

                <p
                  className="max-w-xl text-sm leading-relaxed sm:text-base"
                  style={{ color: theme.textMuted }}
                >
                  {item.description}
                </p>

                {/* Quick Highlight Strip (Price, Prep Time, Energy) */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div
                    className="rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm"
                    style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                  >
                    <span className="font-mono tabular-nums">
                      {selectedPrice !== null ? formatINR(selectedPrice) : 'Price configurable'}
                    </span>
                    <span className="ml-1.5 text-xs font-medium opacity-85">
                      · {PORTION_LABELS[selectedPortion]}
                    </span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-sm ${surfaceBtnClass}`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">Est. {item.prepTimeMinutes} mins</span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-sm ${surfaceBtnClass}`}
                  >
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono tabular-nums">
                      {scaledNutrition.caloriesKcal} kcal
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Centered 3D Floating Dish Plate + Floating Component Callouts */}
              <div className="relative flex items-center justify-center py-4 lg:col-span-6">
                <div
                  onPointerMove={handlePlateMove}
                  onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                  className="relative flex w-full max-w-[380px] items-center justify-center sm:max-w-[430px]"
                  style={{ perspective: 900 }}
                >
                  {/* Decorative orbital ring */}
                  <div
                    className="pointer-events-none absolute inset-3 rounded-full border-2 border-dashed opacity-45"
                    style={{ borderColor: theme.textPrimary }}
                    aria-hidden="true"
                  />

                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: [0, -8, 0],
                            rotateX: tilt.x,
                            rotateY: tilt.y,
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                            rotateX: { type: 'spring', stiffness: 180, damping: 20 },
                            rotateY: { type: 'spring', stiffness: 180, damping: 20 },
                          }
                    }
                    className="relative aspect-square w-60 overflow-hidden rounded-full border-4 border-white/80 bg-[#FFF8ED] shadow-[0_30px_65px_-15px_rgba(0,0,0,0.45)] sm:w-72 lg:w-[310px]"
                  >
                    {!imgError && item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-[#33231D]">
                        <Utensils className="h-12 w-12 text-[#641E16]/70" aria-hidden="true" />
                        <span className="font-display text-base font-semibold text-center">
                          {item.name}
                        </span>
                      </div>
                    )}
                  </motion.div>

                  {/* Floating Plate Component Callouts (desktop/tablet orbit) */}
                  {topComponents.map((comp, idx) => (
                    <motion.div
                      key={comp}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.12 + idx * 0.08, duration: 0.3 }}
                      className={`hidden sm:flex absolute ${floatingPositions[idx]} max-w-[175px] items-center gap-2 rounded-xl border border-black/10 bg-white/95 px-3 py-2 text-[11px] font-semibold text-[#33231D] shadow-md backdrop-blur-sm`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-[#641E16]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug line-clamp-2">{comp}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* DETAILED CARDS: Food Components + Complete Nutrition + Order Controls */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Card 1: Food Components & Key Ingredients */}
              <div className="rounded-2xl border border-black/10 bg-[#FFF8ED] p-6 text-[#33231D] shadow-xl lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-[#641E16]" aria-hidden="true" />
                    <h3 className="font-display text-xl font-semibold text-[#33231D]">
                      Food Components
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B554B]">
                    What is served on your plate when you order this dish:
                  </p>
                  <ul className="space-y-2" data-testid="food-components-list">
                    {item.components.map((component, idx) => (
                      <li
                        key={`${component}-${idx}`}
                        className="flex items-start gap-2.5 rounded-xl border border-[#33231D]/10 bg-white px-3.5 py-2.5 text-sm text-[#33231D]"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#641E16]/10 font-mono text-[11px] font-bold text-[#641E16]">
                          {idx + 1}
                        </span>
                        <span className="leading-snug">{component}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 border-t border-[#33231D]/10 pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#33231D]">Key Ingredients</h4>
                    <span className="text-[11px] text-[#6B554B]">{item.ingredientsNote}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#6B554B]">
                    {item.ingredients.length > 0
                      ? item.ingredients.join(' · ')
                      : 'Ingredients can be updated from the Admin Dashboard.'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#33231D]/12 bg-white p-3.5 text-xs text-[#6B554B]">
                  <div className="flex items-center gap-2 font-semibold text-[#641E16]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      Estimated preparation time: {item.prepTimeMinutes} minutes
                    </span>
                  </div>
                  <p className="mt-1">
                    Preparation times are estimates and may change depending on kitchen workload.
                  </p>
                </div>
              </div>

              {/* Card 2: Sugar, Protein, Fats, Carbohydrates + Portion Pack & Add to Cart */}
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-black/10 bg-white p-6 text-[#33231D] shadow-xl lg:col-span-7">
                {/* Nutrition Breakdown */}
                <div className="space-y-4" data-testid="nutrition-facts-panel">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#33231D]/10 pb-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#33231D]">
                        Nutritional Breakdown
                      </h3>
                      <p className="text-xs text-[#6B554B]">
                        {item.nutritionNote}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block font-mono text-lg font-bold text-[#641E16] tabular-nums">
                        {scaledNutrition.caloriesKcal} kcal
                      </span>
                      <span className="text-[11px] text-[#6B554B] tabular-nums">
                        {PORTION_LABELS[selectedPortion]} ({PORTION_NUTRITION_MULTIPLIER[selectedPortion]}×) × {quantity}
                      </span>
                    </div>
                  </div>

                  {/* 4 Core Macro Stat Tiles: Protein, Carbohydrates, Fats, Sugar */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <MacroStatTile
                      label="Protein"
                      grams={scaledNutrition.proteinGrams}
                      ratio={scaledNutrition.proteinGrams / totalMacros}
                      barColor="#15803D"
                      testId="nutrition-protein"
                    />
                    <MacroStatTile
                      label="Carbohydrates"
                      grams={scaledNutrition.carbsGrams}
                      ratio={scaledNutrition.carbsGrams / totalMacros}
                      barColor="#B45309"
                      testId="nutrition-carbs"
                    />
                    <MacroStatTile
                      label="Fats"
                      grams={scaledNutrition.fatsGrams}
                      ratio={scaledNutrition.fatsGrams / totalMacros}
                      barColor="#641E16"
                      testId="nutrition-fats"
                    />
                    <MacroStatTile
                      label="Sugar"
                      grams={scaledNutrition.sugarGrams}
                      ratio={scaledNutrition.sugarGrams / totalMacros}
                      barColor="#BE185D"
                      testId="nutrition-sugar"
                    />
                  </div>
                </div>

                {/* Portion Selection (3 Independent Packs) */}
                <div className="space-y-3 border-t border-[#33231D]/10 pt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#33231D]">Select Portion Pack</h3>
                    <span className="text-xs text-[#6B554B]">
                      Nutrition updates automatically by pack size
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {PORTIONS.map((portion) => {
                      const price = getPortionPrice(item, portion);
                      const isSelected = selectedPortion === portion;
                      const configured = price !== null;
                      return (
                        <button
                          key={portion}
                          type="button"
                          disabled={!configured}
                          onClick={() => setSelectedPortion(portion)}
                          className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors ${
                            isSelected && configured
                              ? 'border-[#641E16] bg-[#FFF8ED] ring-1 ring-[#641E16]'
                              : configured
                              ? 'border-[#33231D]/15 bg-white hover:border-[#641E16]/50'
                              : 'border-[#33231D]/10 bg-[#FFF8ED]/50 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#33231D]">
                            {PORTION_LABELS[portion]}
                          </span>
                          <span className="mt-1 font-mono text-sm font-bold text-[#641E16] tabular-nums">
                            {configured ? formatINR(price) : 'Admin configurable'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Order Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#33231D]/10 pt-5">
                  <div className="flex items-center rounded-xl border border-[#33231D]/20 bg-[#FFF8ED]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-11 w-11 items-center justify-center text-[#33231D] hover:text-[#641E16]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="flex h-11 w-11 items-center justify-center text-[#33231D] hover:text-[#641E16]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!canOrder}
                    onClick={handleAdd}
                    className="flex-1 rounded-xl bg-[#641E16] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A140E] disabled:cursor-not-allowed disabled:bg-[#33231D]/25 whitespace-nowrap"
                  >
                    {!item.available
                      ? 'Currently Unavailable'
                      : selectedPrice === null
                      ? 'Price Not Configured Yet'
                      : `Add to Cart · ${formatINR(selectedPrice * quantity)}`}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

interface MacroStatTileProps {
  label: string;
  grams: number;
  ratio: number;
  barColor: string;
  testId: string;
}

function MacroStatTile({ label, grams, ratio, barColor, testId }: MacroStatTileProps) {
  const pct = Math.min(100, Math.max(8, Math.round(ratio * 100)));
  return (
    <div
      className="rounded-xl border border-[#33231D]/12 bg-[#FFF8ED] p-3.5 space-y-2"
      data-testid={testId}
    >
      <p className="text-xs font-medium text-[#6B554B]">{label}</p>
      <p className="font-mono text-xl font-bold text-[#33231D] tabular-nums">
        {grams}g
      </p>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#33231D]/10">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}
