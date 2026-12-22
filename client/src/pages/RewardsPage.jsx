import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Coins, Gift, Lock, Sparkles, Tag } from 'lucide-react';
import { ConfirmRedeemModal } from '../components/ConfirmRedeemModal';
import { StatusBanner } from '../components/StatusBanner';
import { useWallet } from '../context/WalletContext';
import { extractApiErrorMessage, fetchOffers, redeemOfferById } from '../services/api';
import { formatTimestamp } from '../utils/formatters';

export function RewardsPage() {
  const { wallet, updateWalletSnapshot } = useWallet();
  const [offers, setOffers] = useState([]);
  const [redeemedOffers, setRedeemedOffers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [pendingOffer, setPendingOffer] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState(null);

  const loadOffers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOffers();
      setOffers(data.offers || []);
      setRedeemedOffers(data.redeemedOffers || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load reward offers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers, wallet.pointsBalance]);

  async function handleConfirmRedeem(offerId) {
    setSubmitting(true);
    setError(null);
    setSuccessBanner(null);
    try {
      const result = await redeemOfferById(offerId);
      if (result.wallet) {
        updateWalletSnapshot(result.wallet);
      }
      setPendingOffer(null);
      setSuccessBanner(
        `Redeemed sample offer "${result.redemption.offerName}"! Demo voucher code: ${result.redemption.voucherCode} (for demonstration only; cannot be redeemed externally).`
      );
      await loadOffers();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to redeem offer.'));
      setPendingOffer(null);
    } finally {
      setSubmitting(false);
    }
  }

  const categories = ['All', ...new Set(offers.map((offer) => offer.category))];
  const visibleOffers =
    selectedCategory === 'All'
      ? offers
      : offers.filter((offer) => offer.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Header & Wallet summary */}
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-card sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
              Rewards Marketplace
            </p>
            <span className="rounded-full border border-cream-300 bg-cream-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sage-700">
              Demo Rewards
            </span>
          </div>
          <h1 className="font-serif text-3xl text-charcoal-900">
            Turn circular wardrobe choices into rewards
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-charcoal-600">
            Explore sample partner offers using eco-points earned from second-hand purchases,
            garment repairs, and rewearing. Eligibility updates from your demo wallet balance, and
            generated voucher codes are demonstrations only (not valid for external merchant checkout).
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-forest-700/15 bg-forest-700 px-6 py-5 text-cream-50">
          <p className="text-xs font-semibold uppercase tracking-wider text-citrus-200">
            Available Balance
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <Coins className="h-5 w-5 text-citrus-200" />
            <span className="tabular-nums text-3xl font-bold">{wallet.pointsBalance}</span>
            <span className="text-sm text-sage-200">eco-pts</span>
          </div>
          <p className="mt-2 text-xs text-sage-100">
            {redeemedOffers.length} of {offers.length} offers redeemed
          </p>
        </div>
      </section>

      {error && (
        <StatusBanner variant="error" title="Rewards error">
          {error}
        </StatusBanner>
      )}

      {successBanner && (
        <StatusBanner variant="success" title="Reward redeemed">
          {successBanner}
        </StatusBanner>
      )}

      {wallet.pointsBalance === 0 && redeemedOffers.length === 0 && (
        <StatusBanner variant="info" title="Earn points to unlock offers">
          Your demo wallet currently has 0 eco-points.{' '}
          <Link to="/scanner" className="font-semibold text-forest-800 underline">
            Scan a garment and choose second-hand, repair, or rewear
          </Link>{' '}
          to start earning points.
        </StatusBanner>
      )}

      {/* Category filters */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter offers by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-forest-700 text-cream-50'
                : 'border border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Offer Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-cream-300 bg-cream-50 p-6"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleOffers.map((offer) => {
            const isRedeemed = offer.redeemed;
            const isEligible = offer.eligible;

            return (
              <article
                key={offer.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-card transition ${
                  isRedeemed
                    ? 'border-forest-600/30 bg-forest-50/60'
                    : 'border-cream-300 bg-cream-50 hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-forest-800">
                      <Tag className="h-3 w-3" />
                      {offer.category}
                    </span>
                    <span className="tabular-nums rounded-full bg-citrus-100 px-3 py-1 text-xs font-bold text-citrus-800">
                      {offer.pointsRequired} pts
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-semibold leading-snug text-charcoal-900">
                    {offer.name}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-sage-600">{offer.partnerName}</p>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-cream-300 pt-4 space-y-3">
                  {/* Eligibility status */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-charcoal-600">Status</span>
                    {isRedeemed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-forest-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Redeemed
                      </span>
                    ) : isEligible ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-forest-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        Eligible now
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-charcoal-600">
                        <Lock className="h-3.5 w-3.5" />
                        Need {offer.pointsShortfall} more pts
                      </span>
                    )}
                  </div>

                  {isRedeemed ? (
                    <div className="rounded-xl border border-forest-700/20 bg-white px-3.5 py-2.5 text-center font-mono text-xs font-semibold text-forest-800">
                      Code: {offer.voucherCode}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!isEligible}
                      onClick={() => setPendingOffer(offer)}
                      aria-label={
                        isEligible
                          ? `Redeem ${offer.name} for ${offer.pointsRequired} points`
                          : `${offer.name} requires ${offer.pointsShortfall} more points`
                      }
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isEligible
                          ? 'bg-forest-700 text-cream-50 hover:bg-forest-800'
                          : 'cursor-not-allowed border border-cream-300 bg-cream-200 text-charcoal-600'
                      }`}
                    >
                      <Gift className="h-4 w-4" />
                      {isEligible ? 'Redeem Reward' : 'Insufficient Points'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Redeemed History */}
      {redeemedOffers.length > 0 && (
        <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-charcoal-900">Your Demo Vouchers</h2>
            <span className="rounded-full border border-cream-300 bg-cream-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sage-700">
              Demo Only
            </span>
          </div>
          <p className="mt-1 text-xs text-charcoal-600">
            Session demonstration vouchers for sample offers. Each offer can be claimed once per
            session and cannot be redeemed externally.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {redeemedOffers.map((rec) => (
              <div
                key={rec.offerId}
                className="flex items-center justify-between gap-4 rounded-xl border border-cream-300 bg-cream-100 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-charcoal-900">{rec.offerName}</p>
                  <p className="text-xs text-charcoal-600">
                    {rec.partnerName} · {rec.pointsSpent} pts · {formatTimestamp(rec.redeemedAt)}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-forest-700/20 bg-white px-3 py-1.5 font-mono text-xs font-bold text-forest-800">
                  {rec.voucherCode}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <ConfirmRedeemModal
        offer={pendingOffer}
        walletBalance={wallet.pointsBalance}
        submitting={submitting}
        onCancel={() => setPendingOffer(null)}
        onConfirm={handleConfirmRedeem}
      />
    </div>
  );
}
