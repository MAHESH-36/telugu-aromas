import { useState } from 'react';
import { Clock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types/restaurant';
import {
  calculateCartTotal,
  estimateOrderPrepMinutes,
  formatINR,
  fromPaise,
  PORTION_LABELS,
  toPaise,
} from '../utils/menuLogic';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  activeTable: string;
  onChangeQty: (cartKey: string, nextQty: number) => void;
  onPlaceOrder: (notes?: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  activeTable,
  onChangeQty,
  onPlaceOrder,
}: CartDrawerProps) {
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const total = calculateCartTotal(cart);
  const estPrep = estimateOrderPrepMinutes(cart);

  const handleSubmit = () => {
    if (cart.length === 0) return;
    onPlaceOrder(notes);
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#33231D]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your order cart"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FFF8ED] border-l border-[#33231D]/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#33231D]/12 bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#33231D]">
              Order Summary
            </h2>
            <p className="text-xs font-medium text-[#641E16] tabular-nums">
              Table: {activeTable}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#33231D]/15 text-[#33231D] hover:bg-[#FFF8ED]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[#641E16]/40" aria-hidden="true" />
              <p className="font-display text-lg font-medium text-[#33231D]">
                Your table cart is empty
              </p>
              <p className="text-sm text-[#6B554B] max-w-xs">
                Browse our authentic tiffins, dosas, and Andhra specialities to add dishes to your order.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#33231D]/10 rounded-xl border border-[#33231D]/12 bg-white">
                {cart.map((item) => {
                  const lineTotal = fromPaise(toPaise(item.unitPrice) * item.quantity);
                  return (
                    <li key={item.cartKey} className="flex items-start justify-between gap-3 p-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-medium text-[#33231D] truncate">{item.foodName}</p>
                        <p className="text-xs text-[#6B554B]">
                          {PORTION_LABELS[item.portion]} ·{' '}
                          <span className="font-mono tabular-nums">{formatINR(item.unitPrice)}</span> each
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-[#33231D]/20 bg-[#FFF8ED]">
                            <button
                              type="button"
                              onClick={() => onChangeQty(item.cartKey, item.quantity - 1)}
                              aria-label={`Decrease ${item.foodName} quantity`}
                              className="flex h-8 w-8 items-center justify-center text-[#33231D] hover:text-[#641E16]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onChangeQty(item.cartKey, item.quantity + 1)}
                              aria-label={`Increase ${item.foodName} quantity`}
                              className="flex h-8 w-8 items-center justify-center text-[#33231D] hover:text-[#641E16]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onChangeQty(item.cartKey, 0)}
                            aria-label={`Remove ${item.foodName} from cart`}
                            className="p-2 text-[#6B554B] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right font-mono text-sm font-semibold text-[#33231D] tabular-nums">
                        {formatINR(lineTotal)}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Estimated overall preparation time */}
              <div className="rounded-xl border border-[#33231D]/12 bg-white p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#641E16]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    Estimated overall preparation time: ~{estPrep} minutes
                  </span>
                </div>
                <p className="mt-1 text-[#6B554B]">
                  Preparation times are estimates and may change depending on kitchen workload.
                </p>
              </div>

              {/* Optional Kitchen Notes */}
              <div className="space-y-1.5">
                <label htmlFor="cart-notes" className="block text-xs font-semibold text-[#33231D]">
                  Kitchen preferences (optional)
                </label>
                <textarea
                  id="cart-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., less spicy karam, extra sambar..."
                  className="w-full rounded-xl border border-[#33231D]/15 bg-white px-3 py-2 text-sm text-[#33231D] placeholder:text-[#6B554B]/60 focus:border-[#641E16] focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Totals & Place Order */}
        {cart.length > 0 && (
          <div className="border-t border-[#33231D]/12 bg-white p-6 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#6B554B]">Final Bill Total</span>
              <span
                className="font-mono text-2xl font-bold text-[#33231D] tabular-nums"
                data-testid="cart-final-total"
              >
                {formatINR(total)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full rounded-lg bg-[#641E16] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A140E]"
            >
              Place Order for Table {activeTable}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
