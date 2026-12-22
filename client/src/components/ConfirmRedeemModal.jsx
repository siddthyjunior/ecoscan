import { useRef } from 'react';
import { Gift, X } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';

export function ConfirmRedeemModal({ offer, walletBalance, submitting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useModalAccessibility({
    isOpen: Boolean(offer),
    containerRef: dialogRef,
    onClose: onCancel,
    disabled: submitting,
  });

  if (!offer) {
    return null;
  }

  const remainingBalance = walletBalance - offer.pointsRequired;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redeem-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onCancel();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-receipt"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-100 text-forest-700">
              <Gift className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
                Confirm Redemption
              </p>
              <h2 id="redeem-modal-title" className="text-base font-semibold text-charcoal-900">
                {offer.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg p-1 text-charcoal-600 transition hover:bg-cream-200"
            aria-label="Close confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-charcoal-600">{offer.description}</p>

        <div className="mt-4 space-y-2 rounded-xl border border-cream-300 bg-cream-100 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-charcoal-600">Current wallet balance</span>
            <span className="tabular-nums font-medium text-charcoal-900">{walletBalance} pts</span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal-600">Points required</span>
            <span className="tabular-nums font-semibold text-forest-700">-{offer.pointsRequired} pts</span>
          </div>
          <div className="border-t border-cream-300 pt-2 flex justify-between">
            <span className="font-medium text-charcoal-900">Balance after redemption</span>
            <span className="tabular-nums font-semibold text-charcoal-900">{remainingBalance} pts</span>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-charcoal-600">
          This sample offer can be redeemed once per demo wallet session. The generated voucher code
          is for demonstration only and cannot be redeemed externally.
        </p>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-cream-300 bg-cream-100 px-4 py-2 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(offer.id)}
            disabled={submitting}
            className="rounded-xl bg-forest-700 px-4 py-2 text-sm font-medium text-cream-50 transition hover:bg-forest-800 disabled:opacity-60"
          >
            {submitting ? 'Redeeming...' : 'Confirm & Redeem'}
          </button>
        </div>
      </div>
    </div>
  );
}
