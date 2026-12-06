import { useState } from 'react';
import { ChevronRight, Clock, Minus, Plus, Utensils } from 'lucide-react';
import type { FoodItem, PortionType } from '../types/restaurant';
import { formatINR, getFirstAvailablePortion, getStartingPrice } from '../utils/menuLogic';

interface FoodCardProps {
  item: FoodItem;
  cartQuantity?: number;
  variant?: 'default' | 'special-tile';
  onSelectDish: (item: FoodItem) => void;
  onQuickAdd: (item: FoodItem, portion: PortionType) => void;
  onChangeCartQty?: (item: FoodItem, portion: PortionType, nextQty: number) => void;
}

export function FoodCard({
  item,
  cartQuantity = 0,
  variant = 'default',
  onSelectDish,
  onQuickAdd,
  onChangeCartQty,
}: FoodCardProps) {
  const [imgError, setImgError] = useState(false);
  const startingPrice = getStartingPrice(item);
  const firstPortion = getFirstAvailablePortion(item);
  const canQuickAdd = item.available && firstPortion !== null;

  const dietaryBadge = (
    <span
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border ${
        item.dietary === 'VEG' ? 'border-emerald-700' : 'border-[#991B1B]'
      }`}
      title={item.dietary === 'VEG' ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={item.dietary === 'VEG' ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          item.dietary === 'VEG' ? 'bg-emerald-700' : 'bg-[#991B1B]'
        }`}
      />
    </span>
  );

  // Compact horizontal-scroll card used for Today's Specials on mobile (< md)
  if (variant === 'special-tile') {
    return (
      <article
        className="w-[215px] shrink-0 snap-start flex flex-col overflow-hidden rounded-xl border border-[#33231D]/12 bg-white md:w-auto md:shrink"
        data-testid={`special-card-${item.id}`}
      >
        <button
          type="button"
          onClick={() => onSelectDish(item)}
          aria-label={`View details for ${item.name}`}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7EBDC] text-left"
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
            <div className="flex h-full w-full items-center justify-center bg-[#F7EBDC]">
              <Utensils className="h-7 w-7 text-[#641E16]/50" aria-hidden="true" />
            </div>
          )}
        </button>

        <div className="flex flex-1 flex-col justify-between gap-2 p-3 md:p-5">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] text-[#6B554B]">
              {dietaryBadge}
              <span className="truncate">{item.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">{item.prepTimeMinutes}m</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectDish(item)}
              className="block text-left w-full"
            >
              <h3 className="font-display text-sm md:text-lg font-semibold text-[#33231D] line-clamp-1 hover:text-[#641E16]">
                {item.name}
              </h3>
            </button>
            <p className="hidden md:block line-clamp-2 text-sm text-[#6B554B]">
              {item.description}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#33231D]/8">
            <span className="font-mono text-sm md:text-base font-bold text-[#33231D] tabular-nums">
              {startingPrice !== null ? formatINR(startingPrice) : 'Configurable'}
            </span>
            {canQuickAdd && firstPortion && (
              cartQuantity > 0 && onChangeCartQty ? (
                <div className="inline-flex items-center rounded-lg border border-[#641E16] bg-[#641E16] text-white">
                  <button
                    type="button"
                    onClick={() => onChangeCartQty(item, firstPortion, cartQuantity - 1)}
                    aria-label={`Remove one ${item.name}`}
                    className="px-2 py-1 text-xs font-bold"
                  >
                    <Minus className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span className="px-1.5 font-mono text-xs font-bold tabular-nums">
                    {cartQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeCartQty(item, firstPortion, cartQuantity + 1)}
                    aria-label={`Add one more ${item.name}`}
                    className="px-2 py-1 text-xs font-bold"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onQuickAdd(item, firstPortion)}
                  aria-label={`Add ${item.name} to cart`}
                  className="rounded-lg border border-[#641E16]/25 bg-white px-3 py-1 text-xs font-bold uppercase text-[#641E16] hover:bg-[#641E16] hover:text-white transition-colors"
                >
                  + Add
                </button>
              )
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-xl border border-[#33231D]/12 bg-white transition-transform duration-200 md:hover:-translate-y-0.5"
      data-testid={`food-card-${item.id}`}
    >
      {/* MOBILE SWIGGY-STYLE COMPACT ROW (< md) */}
      <div className="flex items-start justify-between gap-3 p-3.5 md:hidden">
        {/* Left Dish Details */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-[#6B554B]">
            {dietaryBadge}
            {item.isPopular && (
              <span className="font-semibold text-[#A15B12]">Bestseller</span>
            )}
            {item.isPopular && <span aria-hidden="true">·</span>}
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {item.prepTimeMinutes} min
            </span>
            {!item.available && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#991B1B]">Sold out</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectDish(item)}
            className="block w-full text-left focus-visible:outline-none"
          >
            <h3 className="font-display text-base font-semibold text-[#33231D] leading-snug">
              {item.name}
            </h3>
          </button>

          <div className="flex items-baseline gap-1.5">
            {startingPrice !== null ? (
              <>
                <span className="font-mono text-sm font-bold text-[#33231D] tabular-nums">
                  {formatINR(startingPrice)}
                </span>
                <span className="text-[11px] text-[#6B554B]">Single Pack</span>
              </>
            ) : (
              <span className="text-xs font-medium text-[#6B554B]">
                Price set by restaurant
              </span>
            )}
          </div>

          <p className="line-clamp-2 text-xs text-[#6B554B] leading-relaxed">
            {item.description}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[10px] font-medium text-[#6B554B] tabular-nums truncate">
              {item.nutrition.caloriesKcal} kcal · P {item.nutrition.proteinGrams}g · C{' '}
              {item.nutrition.carbsGrams}g
            </span>
            <button
              type="button"
              onClick={() => onSelectDish(item)}
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#641E16] shrink-0"
            >
              <span>Details</span>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Square Image with Swiggy Overlapping ADD / Qty Stepper */}
        <div className="relative mb-3 w-28 shrink-0">
          <button
            type="button"
            onClick={() => onSelectDish(item)}
            aria-label={`View details for ${item.name}`}
            className="relative block h-28 w-28 overflow-hidden rounded-xl bg-[#F7EBDC] border border-[#33231D]/10"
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
              <div className="flex h-full w-full items-center justify-center bg-[#F7EBDC]">
                <Utensils className="h-6 w-6 text-[#641E16]/50" aria-hidden="true" />
              </div>
            )}
            {!item.available && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#33231D]/55">
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#991B1B]">
                  Unavailable
                </span>
              </div>
            )}
          </button>

          {canQuickAdd && firstPortion && (
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10">
              {cartQuantity > 0 && onChangeCartQty ? (
                <div className="inline-flex h-8 w-24 items-center justify-between rounded-lg border border-[#641E16] bg-white px-1.5 shadow-sm text-[#641E16]">
                  <button
                    type="button"
                    onClick={() => onChangeCartQty(item, firstPortion, cartQuantity - 1)}
                    aria-label={`Decrease ${item.name} quantity`}
                    className="flex h-6 w-6 items-center justify-center font-bold"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {cartQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeCartQty(item, firstPortion, cartQuantity + 1)}
                    aria-label={`Increase ${item.name} quantity`}
                    className="flex h-6 w-6 items-center justify-center font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onQuickAdd(item, firstPortion)}
                  aria-label={`Add ${item.name} to cart`}
                  className="flex h-8 w-24 items-center justify-center rounded-lg border border-[#33231D]/15 bg-white text-xs font-bold uppercase tracking-wide text-[#641E16] shadow-sm hover:bg-[#641E16] hover:text-white transition-colors"
                >
                  ADD
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP / TABLET EDITORIAL CARD (md+) */}
      <div className="hidden md:flex md:flex-1 md:flex-col">
        <button
          type="button"
          onClick={() => onSelectDish(item)}
          aria-label={`View details for ${item.name}`}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7EBDC] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#641E16]"
        >
          {!imgError && item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F7EBDC] to-[#EAD7BE] p-4 text-center">
              <Utensils className="h-8 w-8 text-[#641E16]/60" aria-hidden="true" />
              <span className="font-display text-sm font-medium text-[#33231D]">{item.name}</span>
            </div>
          )}

          {!item.available && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#33231D]/65">
              <span className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-[#641E16]">
                Currently Unavailable
              </span>
            </div>
          )}
        </button>

        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B554B]">
              <div className="flex items-center gap-2">
                {dietaryBadge}
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {item.prepTimeMinutes} min
                </span>
              </div>
              <span className={item.available ? 'text-emerald-800 font-medium' : 'text-[#991B1B] font-medium'}>
                {item.available ? 'Available' : 'Sold out'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectDish(item)}
              className="block text-left focus-visible:outline-none"
            >
              <h3 className="font-display text-lg font-semibold text-[#33231D] group-hover:text-[#641E16] transition-colors">
                {item.name}
              </h3>
            </button>

            <p className="line-clamp-2 text-sm text-[#6B554B] leading-relaxed">
              {item.description}
            </p>

            <p className="text-[11px] font-medium text-[#6B554B] tabular-nums">
              {item.nutrition.caloriesKcal} kcal · P {item.nutrition.proteinGrams}g · C{' '}
              {item.nutrition.carbsGrams}g · F {item.nutrition.fatsGrams}g · Sugar{' '}
              {item.nutrition.sugarGrams}g
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#33231D]/10">
            <div>
              {startingPrice !== null ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-base font-semibold text-[#33231D] tabular-nums">
                    {formatINR(startingPrice)}
                  </span>
                  <span className="text-xs text-[#6B554B]">Single</span>
                </div>
              ) : (
                <span className="text-xs font-medium text-[#6B554B]">
                  Price set by restaurant
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectDish(item)}
                className="rounded-lg border border-[#33231D]/20 px-3 py-2 text-xs font-semibold text-[#33231D] transition-colors hover:bg-[#FFF8ED] whitespace-nowrap shrink-0"
              >
                Details
              </button>
              {canQuickAdd && firstPortion && (
                cartQuantity > 0 && onChangeCartQty ? (
                  <div className="inline-flex items-center rounded-lg border border-[#641E16] bg-[#641E16] text-white">
                    <button
                      type="button"
                      onClick={() => onChangeCartQty(item, firstPortion, cartQuantity - 1)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="px-2.5 py-2 text-xs font-bold"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-1.5 font-mono text-xs font-bold tabular-nums">
                      {cartQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeCartQty(item, firstPortion, cartQuantity + 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="px-2.5 py-2 text-xs font-bold"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onQuickAdd(item, firstPortion)}
                    aria-label={`Add ${item.name} to cart`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#641E16] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4A140E] whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
