import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  QrCode,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import type { CustomerOrder, PaymentStatus, RestaurantSettings } from '../types/restaurant';
import {
  buildUpiDeepLink,
  formatINR,
  ORDER_STATUS_SEQUENCE,
  PORTION_LABELS,
  verifyOrderBillMatchesItems,
} from '../utils/menuLogic';

interface OrderTrackingPaymentProps {
  orders: CustomerOrder[];
  activeTable: string;
  settings: RestaurantSettings;
  onSubmitUpiPayment: (
    orderId: string,
    utr: string,
    reportedAmount: number
  ) => { ok: boolean; error?: string };
  onBackToMenu: () => void;
}

export function OrderTrackingPayment({
  orders,
  activeTable,
  settings,
  onSubmitUpiPayment,
  onBackToMenu,
}: OrderTrackingPaymentProps) {
  const tableOrders = orders.filter((o) => o.tableCode === activeTable);
  const displayOrders = tableOrders.length > 0 ? tableOrders : orders;

  const [utrDrafts, setUtrDrafts] = useState<Record<string, string>>({});
  const [amountDrafts, setAmountDrafts] = useState<Record<string, string>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getPaymentBadgeColor = (status: PaymentStatus) => {
    if (status === 'Verified & Paid') return 'text-emerald-800';
    if (status === 'Pending Verification') return 'text-amber-800';
    if (status === 'Verification Failed') return 'text-[#991B1B]';
    return 'text-[#641E16]';
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handlePaymentSubmit = (order: CustomerOrder) => {
    const utr = utrDrafts[order.orderId] ?? '';
    const amountRaw = amountDrafts[order.orderId] ?? order.totalAmount.toFixed(2);
    const parsedAmount = Number(amountRaw);
    if (!Number.isFinite(parsedAmount)) {
      setFormErrors((prev) => ({
        ...prev,
        [order.orderId]: 'Please enter a valid numeric payment amount.',
      }));
      return;
    }

    const res = onSubmitUpiPayment(order.orderId, utr, parsedAmount);
    if (!res.ok) {
      setFormErrors((prev) => ({
        ...prev,
        [order.orderId]: res.error ?? 'Could not submit payment details.',
      }));
    } else {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[order.orderId];
        return next;
      });
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#33231D]/12 pb-5">
        <div>
          <p className="text-xs font-medium text-[#6B554B]">
            Table {activeTable} · Live Kitchen Tracking &amp; Verified Bill Payment
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#33231D]">
            Your Orders &amp; Payment QR
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToMenu}
          className="rounded-lg border border-[#33231D]/20 bg-white px-4 py-2 text-sm font-semibold text-[#33231D] hover:bg-[#F7EBDC] whitespace-nowrap"
        >
          Back to Menu
        </button>
      </div>

      {displayOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#33231D]/12 bg-white p-10 text-center space-y-3">
          <Receipt className="mx-auto h-10 w-10 text-[#641E16]/50" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-[#33231D]">
            No orders placed yet for {activeTable}
          </h2>
          <p className="text-sm text-[#6B554B]">
            Select dishes from the menu and place an order to track kitchen status and pay via UPI QR.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {displayOrders.map((order) => {
            const currentStepIdx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
            const billCheck = verifyOrderBillMatchesItems(order);
            const upiLink = buildUpiDeepLink(
              settings.upiVpa,
              settings.upiMerchantName || settings.restaurantName,
              order
            );
            const amountValue =
              amountDrafts[order.orderId] ?? order.totalAmount.toFixed(2);
            const utrValue = utrDrafts[order.orderId] ?? order.customerUtr ?? '';
            const formError = formErrors[order.orderId];

            return (
              <div
                key={order.orderId}
                data-testid={`order-card-${order.orderId}`}
                className="overflow-hidden rounded-2xl border border-[#33231D]/12 bg-white"
              >
                {/* Order Summary Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#33231D]/10 bg-[#FFF8ED] px-5 sm:px-6 py-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs text-[#6B554B]">
                      <span className="font-mono font-semibold text-[#641E16] tabular-nums">
                        {order.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Table {order.tableCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="font-display text-lg font-semibold text-[#33231D]">
                      Status: {order.status}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#6B554B]">Locked Final Bill Amount</p>
                    <p
                      className="font-mono text-xl font-bold text-[#33231D] tabular-nums"
                      data-testid={`order-bill-total-${order.orderId}`}
                    >
                      {formatINR(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Progress Tracker */}
                <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#33231D]/10">
                  <div className="mb-3 flex items-center gap-2 text-xs text-[#6B554B]">
                    <Clock className="h-3.5 w-3.5 text-[#641E16]" aria-hidden="true" />
                    <span className="tabular-nums">
                      Estimated kitchen time: ~{order.estimatedPrepMinutes} mins (estimate subject to kitchen load)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {ORDER_STATUS_SEQUENCE.map((step, idx) => {
                      const reached = idx <= currentStepIdx;
                      return (
                        <div
                          key={step}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                            reached
                              ? 'border-[#641E16] bg-[#641E16] text-white'
                              : 'border-[#33231D]/12 bg-[#FFF8ED] text-[#6B554B]'
                          }`}
                        >
                          {idx + 1}. {step}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Two Column: Itemized Receipt + Official Restaurant UPI Payment QR */}
                <div className="grid grid-cols-1 divide-y divide-[#33231D]/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                  <div className="p-5 sm:p-6 lg:col-span-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#33231D]">Ordered Items</h3>
                      {billCheck.valid ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Bill Matches Items</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B]">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Bill Mismatch ({formatINR(billCheck.computedTotal)})</span>
                        </span>
                      )}
                    </div>

                    <ul className="divide-y divide-[#33231D]/8 text-sm">
                      {order.items.map((line, i) => (
                        <li
                          key={`${line.foodId}-${i}`}
                          className="flex items-center justify-between py-2.5 gap-3"
                        >
                          <div>
                            <p className="font-medium text-[#33231D]">
                              {line.foodName} × {line.quantity}
                            </p>
                            <p className="text-xs text-[#6B554B]">
                              {PORTION_LABELS[line.portion]} · {formatINR(line.unitPrice)}
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#33231D] tabular-nums">
                            {formatINR(line.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between border-t border-[#33231D]/12 pt-3 text-sm font-semibold text-[#33231D]">
                      <span>Verified Order Total</span>
                      <span className="font-mono tabular-nums">
                        {formatINR(billCheck.computedTotal)}
                      </span>
                    </div>

                    {order.customerNotes && (
                      <p className="text-xs text-[#6B554B] pt-2 border-t border-[#33231D]/10">
                        Note: {order.customerNotes}
                      </p>
                    )}
                  </div>

                  {/* Dedicated Restaurant Payment QR Section */}
                  <div className="p-5 sm:p-6 lg:col-span-6 bg-[#FFF8ED]/50 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#33231D]">
                          Pay {settings.restaurantName}
                        </h3>
                        <p className={`text-xs font-semibold ${getPaymentBadgeColor(order.paymentStatus)}`}>
                          Payment Status: {order.paymentStatus}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(order.totalAmount.toFixed(2), `amt-${order.orderId}`)}
                        title="Copy exact bill amount"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#33231D]/15 bg-white px-2.5 py-1 font-mono text-base font-bold text-[#641E16] tabular-nums hover:bg-[#FFF8ED]"
                      >
                        <span>{formatINR(order.totalAmount)}</span>
                        <Copy className="h-3.5 w-3.5 text-[#6B554B]" aria-hidden="true" />
                      </button>
                    </div>
                    {copiedId === `amt-${order.orderId}` && (
                      <p className="text-[11px] font-medium text-emerald-800">
                        Exact bill amount {order.totalAmount.toFixed(2)} copied.
                      </p>
                    )}

                    <p className="text-xs text-[#6B554B] leading-relaxed">
                      {settings.upiInstructions}
                    </p>

                    <div className="flex flex-col items-center justify-center rounded-xl border border-[#33231D]/12 bg-white p-4 text-center space-y-2.5">
                      {settings.upiQrImageUrl ? (
                        <>
                          <img
                            src={settings.upiQrImageUrl}
                            alt={`${settings.restaurantName} Official UPI QR Code`}
                            referrerPolicy="no-referrer"
                            className="h-44 w-44 object-contain"
                          />
                          <p className="text-[11px] font-medium text-[#6B554B]">
                            Official Merchant UPI QR · Pay exact{' '}
                            <strong className="font-mono text-[#33231D]">
                              {formatINR(order.totalAmount)}
                            </strong>
                          </p>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 py-4 text-[#6B554B]">
                          <QrCode className="h-12 w-12 text-[#641E16]/40" aria-hidden="true" />
                          <p className="text-xs font-medium text-[#33231D]">
                            Official Restaurant UPI QR not uploaded yet
                          </p>
                          <p className="text-[11px] text-[#6B554B] max-w-xs">
                            Owner can upload the restaurant&apos;s actual UPI QR image in Admin Dashboard → Payments &amp; UPI QR, or collect payment at the table.
                          </p>
                        </div>
                      )}

                      {settings.upiVpa && (
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-[#33231D]/10 w-full">
                          <span className="font-mono text-xs text-[#33231D]">
                            UPI ID: <strong>{settings.upiVpa}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.upiVpa!, `vpa-${order.orderId}`)}
                            className="inline-flex items-center gap-1 rounded border border-[#33231D]/20 px-2 py-0.5 text-[11px] font-semibold text-[#33231D] hover:bg-[#FFF8ED]"
                          >
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{copiedId === `vpa-${order.orderId}` ? 'Copied' : 'Copy'}</span>
                          </button>
                          {upiLink && (
                            <a
                              href={upiLink}
                              className="inline-flex items-center gap-1 rounded bg-[#641E16] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4A140E]"
                            >
                              <span>Pay Exact {formatINR(order.totalAmount)} in UPI App</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {order.paymentStatus === 'Verification Failed' && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#991B1B] space-y-1">
                        <p className="font-semibold">Payment Verification Flagged</p>
                        <p>
                          {order.paymentMismatchReason ||
                            'Transaction amount or UTR did not match the exact Final Bill.'}
                        </p>
                      </div>
                    )}

                    {(order.paymentStatus === 'Unpaid' ||
                      order.paymentStatus === 'Verification Failed') && (
                      <div className="rounded-xl border border-[#33231D]/12 bg-white p-4 space-y-3">
                        <p className="text-xs font-semibold text-[#33231D]">
                          Confirm Completed UPI Payment for Verification
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <label
                              htmlFor={`utr-${order.orderId}`}
                              className="text-[11px] font-semibold text-[#6B554B]"
                            >
                              UPI Transaction ID / UTR *
                            </label>
                            <input
                              id={`utr-${order.orderId}`}
                              type="text"
                              value={utrValue}
                              onChange={(e) =>
                                setUtrDrafts((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value,
                                }))
                              }
                              placeholder="e.g. 412895632145"
                              className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 font-mono text-xs text-[#33231D] focus:border-[#641E16] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label
                              htmlFor={`paid-amt-${order.orderId}`}
                              className="text-[11px] font-semibold text-[#6B554B]"
                            >
                              Exact Amount Paid (₹) *
                            </label>
                            <input
                              id={`paid-amt-${order.orderId}`}
                              type="number"
                              step="0.01"
                              value={amountValue}
                              onChange={(e) =>
                                setAmountDrafts((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value,
                                }))
                              }
                              className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 font-mono text-xs text-[#33231D] tabular-nums focus:border-[#641E16] focus:outline-none"
                            />
                          </div>
                        </div>

                        {formError && (
                          <p
                            role="alert"
                            className="text-xs font-semibold text-[#991B1B]"
                          >
                            {formError}
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => handlePaymentSubmit(order)}
                          className="w-full rounded-lg bg-[#641E16] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A140E]"
                        >
                          Submit Payment Proof for Staff Verification
                        </button>
                      </div>
                    )}

                    {order.paymentStatus === 'Pending Verification' && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-1">
                        <p className="font-semibold">
                          Payment submitted — awaiting cashier verification
                        </p>
                        <p className="font-mono tabular-nums">
                          UTR: {order.customerUtr} · Declared Paid:{' '}
                          {formatINR(order.customerReportedAmount ?? order.totalAmount)}
                        </p>
                      </div>
                    )}

                    {order.paymentStatus === 'Verified & Paid' && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900 space-y-1">
                        <div className="flex items-center gap-2 font-semibold">
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                          <span>
                            Verified &amp; Paid ({formatINR(order.verifiedAmount ?? order.totalAmount)})
                          </span>
                        </div>
                        {order.customerUtr && (
                          <p className="font-mono text-[11px] text-emerald-800">
                            UTR: {order.customerUtr}
                            {order.paymentVerifiedAt
                              ? ` · Confirmed ${new Date(order.paymentVerifiedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}`
                              : ''}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
