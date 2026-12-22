import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Coins,
  Gift,
  Leaf,
  RefreshCw,
  ScanLine,
  Sparkles,
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { StatusBanner } from '../components/StatusBanner';
import { useWallet } from '../context/WalletContext';
import { formatKgExact, formatTimestamp } from '../utils/formatters';

export function DashboardPage() {
  const { wallet, health, carbonConfig, loading, error, reloadAll } = useWallet();
  const sampleInsight = carbonConfig.sampleInsight;
  const latestScanActivity = wallet.recentActivity.find((entry) => entry.type === 'scan');
  const hasScans = wallet.totalScans > 0;

  return (
    <div className="space-y-8">
      {error && (
        <StatusBanner variant="error" title="Backend connection issue">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={reloadAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </StatusBanner>
      )}

      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-card sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-sage-400/40 bg-sage-100 px-3 py-1 text-xs font-semibold text-forest-800">
              <Leaf className="h-3.5 w-3.5 text-forest-700" />
              Wardrobe Carbon Footprint &amp; Circular Rewards
            </span>

            <h1 className="font-serif text-3xl font-normal tracking-tight text-charcoal-900 sm:text-4xl">
              Understand your wardrobe.{' '}
              <span className="text-forest-700">Make better choices.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-charcoal-600">
              Photograph a single garment or a full outfit to review reference carbon footprint
              estimates, log circular wardrobe actions like buying second-hand or repairing, and earn
              eco-reward points.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/scanner"
                className="inline-flex items-center gap-2.5 rounded-xl bg-forest-700 px-6 py-3.5 text-sm font-semibold text-cream-50 shadow-card transition hover:bg-forest-800"
              >
                <Camera className="h-4 w-4 text-citrus-200" />
                Scan your clothing
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/rewards"
                className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-cream-100 px-5 py-3.5 text-sm font-semibold text-charcoal-900 transition hover:bg-cream-200"
              >
                <Gift className="h-4 w-4 text-forest-700" />
                Explore Rewards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-forest-700/15 bg-forest-700 p-6 text-cream-50">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-citrus-200">
                <span>Session Status</span>
                <span className="rounded-full bg-forest-600 px-2.5 py-0.5 text-[11px] font-semibold">
                  {health.recognitionMode === 'groq' ? 'Groq Vision' : 'Demo Recognition'}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-sage-100">
                {health.recognitionMode === 'groq'
                  ? 'Live garment vision recognition is active. Carbon footprints are computed independently using EcoScan reference tables.'
                  : 'Running in predictable Demo Recognition mode with no external API key required. You can edit or add garments on every scan receipt.'}
              </p>
              <div className="mt-4 border-t border-forest-600 pt-3 text-xs text-sage-200">
                Demo wallet state is stored in server memory and resets when the server restarts.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core KPI Metrics */}
      <section aria-label="Wallet metrics" className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          highlight
          label="Total Eco-Points"
          value={loading ? '...' : wallet.pointsBalance}
          unit="pts"
          caption="Available in your demo wallet for sustainable reward redemptions."
          icon={Coins}
        />
        <MetricCard
          label="Completed Scans"
          value={loading ? '...' : wallet.totalScans}
          unit={wallet.totalScans === 1 ? 'scan' : 'scans'}
          caption="Unique clothing scans scored during this active server session."
          icon={ScanLine}
        />
        <MetricCard
          label="Illustrative Avoided CO2e"
          value={loading ? '...' : formatKgExact(wallet.totalAvoidedEmissionsKg)}
          unit="kg CO2e"
          caption="Estimated savings based on selected second-hand, repair, or rewear actions."
          icon={Leaf}
        />
      </section>

      {/* Activity & Sustainability Insight */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Recent Scan Activity */}
        <div className="lg:col-span-7 rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-charcoal-900">Recent Scan &amp; Wallet Activity</h2>
              <p className="text-xs text-charcoal-600">
                Actual session log from the in-memory EcoScan backend.
              </p>
            </div>
            <Link
              to="/scanner"
              className="text-xs font-semibold text-forest-700 hover:underline"
            >
              New Scan →
            </Link>
          </div>

          {wallet.recentActivity.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-cream-300 bg-cream-100/80 p-8 text-center">
              <ScanLine className="mx-auto h-8 w-8 text-sage-600" />
              <p className="mt-3 text-sm font-semibold text-charcoal-900">No clothing scans recorded yet</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                Upload or capture a garment photo in the scanner to generate your first Impact Receipt
                and earn eco-points.
              </p>
              <Link
                to="/scanner"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-forest-700 px-4 py-2 text-xs font-semibold text-cream-50 transition hover:bg-forest-800"
              >
                Start First Scan
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-cream-300">
              {wallet.recentActivity.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        entry.type === 'redemption'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sage-100 text-forest-700'
                      }`}
                    >
                      {entry.type === 'redemption' ? (
                        <Gift className="h-4 w-4" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-charcoal-900">{entry.title}</p>
                      <p className="text-xs text-charcoal-600">
                        {entry.subtitle}
                        {entry.avoidedEmissionsKg !== undefined && (
                          <span> · {formatKgExact(entry.avoidedEmissionsKg)} kg CO2e avoided</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-sage-600">
                        {formatTimestamp(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`tabular-nums shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      entry.pointsDelta >= 0
                        ? 'bg-citrus-100 text-citrus-800'
                        : 'bg-cream-200 text-charcoal-700'
                    }`}
                  >
                    {entry.pointsDelta >= 0 ? `+${entry.pointsDelta}` : entry.pointsDelta} pts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sustainability Insight */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-600">
                <Sparkles className="h-4 w-4 text-forest-700" />
                Sustainability Insight
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  hasScans
                    ? 'bg-citrus-100 text-citrus-800'
                    : 'border border-cream-300 bg-cream-100 text-charcoal-700'
                }`}
              >
                {hasScans ? 'Actual Session Data' : 'Illustrative Example'}
              </span>
            </div>

            {hasScans ? (
              <>
                <h2 className="mt-2 font-serif text-xl text-charcoal-900">
                  Your session wardrobe impact so far
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                  Across <strong>{wallet.totalScans}</strong> completed{' '}
                  {wallet.totalScans === 1 ? 'scan' : 'scans'}, your logged wardrobe actions account
                  for <strong>{formatKgExact(wallet.totalAvoidedEmissionsKg)} kg CO2e</strong> in
                  illustrative avoided emissions and{' '}
                  <strong>{wallet.pointsBalance} eco-points</strong> currently available.
                </p>
                {latestScanActivity && (
                  <p className="mt-3 rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-xs leading-relaxed text-charcoal-700">
                    Latest scan: <strong>{latestScanActivity.title}</strong> (
                    {latestScanActivity.subtitle},{' '}
                    {formatKgExact(latestScanActivity.totalFootprintKg)} kg CO2e footprint,{' '}
                    +{latestScanActivity.pointsDelta} pts).
                  </p>
                )}
              </>
            ) : (
              <>
                <h2 className="mt-2 font-serif text-xl text-charcoal-900">
                  Illustrative example: outerwear &amp; denim impact
                </h2>
                {sampleInsight ? (
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                    No scans logged yet—here is a sample calculation using reference values. A{' '}
                    <strong>
                      {sampleInsight.items[0]?.categoryLabel} ({sampleInsight.items[0]?.carbonKg} kg CO2e)
                    </strong>{' '}
                    and{' '}
                    <strong>
                      {sampleInsight.items[1]?.categoryLabel} ({sampleInsight.items[1]?.carbonKg} kg CO2e)
                    </strong>{' '}
                    combine for <strong>{sampleInsight.totalFootprintKg} kg CO2e</strong>. Choosing{' '}
                    {sampleInsight.action.label.toLowerCase()} applies a{' '}
                    {sampleInsight.action.factor.toFixed(2)} illustrative factor—representing{' '}
                    <strong>{formatKgExact(sampleInsight.estimatedAvoidedEmissionsKg)} kg CO2e</strong>{' '}
                    avoided and <strong>{sampleInsight.pointsEarned} eco-points</strong>.
                  </p>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                    Reference sustainability examples load automatically from the EcoScan carbon configuration API.
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mt-6 space-y-3 border-t border-cream-300 pt-4">
            <Link
              to="/how-it-works"
              className="flex items-center justify-between rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200"
            >
              <span>Review carbon table &amp; methodology</span>
              <ArrowRight className="h-4 w-4 text-forest-700" />
            </Link>
            <Link
              to="/rewards"
              className="flex items-center justify-between rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200"
            >
              <span>Browse circular rewards marketplace</span>
              <ArrowRight className="h-4 w-4 text-forest-700" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
