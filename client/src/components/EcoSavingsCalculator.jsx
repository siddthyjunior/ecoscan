import { ArrowRight, Award, Check, Leaf, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatKgExact } from '../utils/formatters';
import { StatusBanner } from './StatusBanner';

export function EcoSavingsCalculator({
  actions,
  selectedAction,
  onSelectAction,
  scorePreview,
  pointsPerKgAvoided = 10,
  submitting,
  scoreResult,
  submitError,
  onSubmitScore,
  onResetScan,
}) {
  const activeAction =
    scoreResult?.action ||
    scorePreview?.action ||
    (selectedAction ? actions.find((a) => a.key === selectedAction) : null);
  const hasSelection = Boolean(selectedAction || scoreResult);
  const factor = activeAction ? Number(activeAction.factor) : null;

  const displayFootprint = scoreResult
    ? scoreResult.totalFootprintKg
    : (scorePreview?.totalFootprintKg ?? 0);
  const displayAvoided = scoreResult
    ? scoreResult.estimatedAvoidedEmissionsKg
    : scorePreview?.estimatedAvoidedEmissionsKg;
  const displayPoints = scoreResult
    ? scoreResult.pointsEarned
    : scorePreview?.pointsEarned;

  return (
    <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
            Step 3 · Action & Eco-Savings
          </p>
          <h2 className="mt-1 text-lg font-semibold text-charcoal-900">
            Choose Your Wardrobe Action
          </h2>
          <p className="mt-1 text-sm text-charcoal-600">
            Select how you acquired or used these garments to estimate illustrative avoided emissions and earn demo eco-points.
          </p>
        </div>
      </div>

      {/* Action choices */}
      <div
        className="mt-5 grid gap-3 sm:grid-cols-2"
        role="radiogroup"
        aria-label="Wardrobe sustainability action"
      >
        {actions.map((action) => {
          const isSelected = action.key === selectedAction;
          return (
            <button
              key={action.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={Boolean(scoreResult) || submitting}
              onClick={() => onSelectAction(action.key)}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-forest-700 bg-forest-50 ring-1 ring-forest-700'
                  : 'border-cream-300 bg-white hover:border-sage-400 hover:bg-cream-100'
              } disabled:cursor-not-allowed disabled:opacity-80`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-charcoal-900">{action.label}</span>
                <span
                  className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isSelected
                      ? 'bg-forest-700 text-citrus-200'
                      : 'bg-cream-200 text-charcoal-700'
                  }`}
                >
                  × {action.factor.toFixed(2)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-charcoal-600">{action.description}</p>
            </button>
          );
        })}
      </div>

      {/* Three separate metrics: Footprint, Avoided Emissions, Reward Points */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-cream-300 bg-cream-100 p-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-600">
            Total Footprint
          </span>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-charcoal-900">
            {formatKgExact(displayFootprint)}{' '}
            <span className="text-xs font-medium text-charcoal-600">kg CO2e</span>
          </p>
          <p className="mt-1 text-[11px] text-charcoal-600">Sum of item reference values</p>
        </div>

        <div className="rounded-xl border border-sage-400/40 bg-sage-100/70 p-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-800">
            Illustrative Avoided
          </span>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-forest-700">
            {hasSelection && displayAvoided !== null && displayAvoided !== undefined ? (
              <>
                {formatKgExact(displayAvoided)}{' '}
                <span className="text-xs font-medium text-forest-700">kg CO2e</span>
              </>
            ) : (
              <span className="text-lg font-medium text-charcoal-600">—</span>
            )}
          </p>
          <p className="mt-1 font-mono text-[11px] text-charcoal-600">
            {hasSelection && factor !== null
              ? `${formatKgExact(displayFootprint)} × ${factor.toFixed(2)}`
              : 'Select an action above'}
          </p>
        </div>

        <div className="rounded-xl border border-forest-700/20 bg-forest-700 p-4 text-cream-50">
          <span className="text-xs font-semibold uppercase tracking-wider text-citrus-200">
            Eco-Reward Points
          </span>
          <p className="mt-2 tabular-nums text-2xl font-semibold text-citrus-200">
            {hasSelection && displayPoints !== null && displayPoints !== undefined ? (
              <>
                +{displayPoints} <span className="text-xs font-medium text-sage-100">pts</span>
              </>
            ) : (
              <span className="text-lg font-medium text-sage-200">—</span>
            )}
          </p>
          <p className="mt-1 font-mono text-[11px] text-sage-200">
            {hasSelection && displayAvoided !== null && displayAvoided !== undefined
              ? `round(${formatKgExact(displayAvoided)} × ${pointsPerKgAvoided})`
              : 'Awaiting action selection'}
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-charcoal-600">
        <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" />
        <span>
          These avoided-emissions and points figures use illustrative reward-program assumptions rather
          than verified product-level life-cycle assessment (LCA) data.
        </span>
      </p>

      {submitError && (
        <StatusBanner variant="error" title="Could not record eco-score" className="mt-4">
          {submitError}
        </StatusBanner>
      )}

      {scoreResult ? (
        <div className="mt-5 space-y-4">
          <StatusBanner variant="success" title="Scan logged & eco-points awarded">
            Recorded <strong>{scoreResult.action.label}</strong> for{' '}
            <strong>{formatKgExact(scoreResult.totalFootprintKg)} kg CO2e</strong> total footprint.
            Added <strong>+{scoreResult.pointsEarned} eco-points</strong> to your demo wallet (duplicate
            claims for this scan are locked).
          </StatusBanner>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/rewards"
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
            >
              <Award className="h-4 w-4 text-citrus-200" />
              View Rewards Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={onResetScan}
              className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200"
            >
              <RotateCcw className="h-4 w-4" />
              Scan Another Garment
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={!selectedAction || submitting}
            onClick={onSubmitScore}
            className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-3 text-sm font-semibold text-cream-50 shadow-card transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Check className="h-4 w-4 text-citrus-200" />
            {submitting
              ? 'Recording Eco-Score...'
              : selectedAction
                ? `Claim +${displayPoints ?? 0} Eco-Points`
                : 'Select an action to claim points'}
          </button>
        </div>
      )}
    </section>
  );
}
