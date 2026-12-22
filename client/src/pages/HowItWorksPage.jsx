import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Coins, Database, Scale, ShieldAlert } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

export function HowItWorksPage() {
  const { carbonConfig, health } = useWallet();

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
          Methodology &amp; Transparency
        </p>
        <h1 className="font-serif text-3xl text-charcoal-900">How EcoScan works</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-charcoal-600">
          EcoScan separates visual garment identification from deterministic carbon calculations so
          estimates stay transparent, auditable, and easy to adjust.
        </p>
      </section>

      {/* 4-Step Methodology Cards */}
      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-forest-700">
            <Camera className="h-5 w-5" />
            <h2 className="text-base font-semibold text-charcoal-900">1. Garment Recognition</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            Uploaded images are validated for file signature, MIME type, and size (max 5 MB) in
            temporary memory. When a Groq API key is configured, the vision provider identifies
            garment categories, short descriptions, confidence, and optional material cues—never
            carbon scores.
          </p>
          <p className="mt-2 text-xs font-medium text-sage-700">
            Active server mode:{' '}
            {health.recognitionMode === 'groq'
              ? `Qwen Vision via Groq (${health.visionModel})`
              : 'Demo Recognition (predictable simulated fallback; garments are editable)'}
          </p>
        </article>

        <article className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-forest-700">
            <Scale className="h-5 w-5" />
            <h2 className="text-base font-semibold text-charcoal-900">2. Reference Carbon Values</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            Each recognised garment category is matched on the backend against EcoScan&apos;s central
            reference table (`carbonFactors.js`). The combined footprint is the sum of each item&apos;s
            reference value. Users can correct any misidentified category on the Impact Receipt.
          </p>
        </article>

        <article className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-forest-700">
            <Coins className="h-5 w-5" />
            <h2 className="text-base font-semibold text-charcoal-900">
              3. Avoided Emissions &amp; Eco-Points
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            After reviewing the Impact Receipt, you choose the wardrobe action that applies. Avoided
            emissions equal <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">totalFootprint × actionFactor</code>.
            Reward points equal{' '}
            <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">
              round(avoidedEmissions × {carbonConfig.pointsPerKgAvoided || 10})
            </code>
            . Each scan ID can only earn points once.
          </p>
        </article>

        <article className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-forest-700">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="text-base font-semibold text-charcoal-900">
              4. Why These Are Illustrative Estimates
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            A true product-level Life-Cycle Assessment (LCA) depends on exact fibre weight, dye
            chemistry, electricity grid mix at the mill, transport distance, and wash/care habits.
            EcoScan uses simplified category averages to illustrate relative impact rather than
            certified product-level LCA claims.
          </p>
        </article>
      </section>

      {/* Dynamic Carbon Reference Table from backend */}
      <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-charcoal-900">
              Garment Reference Footprints
            </h2>
            <p className="text-xs text-charcoal-600">
              Served dynamically from <code className="font-mono">/api/carbon-factors</code>.
            </p>
          </div>
        </div>

        {/* Mobile card layout for smaller viewports */}
        <div className="mt-4 grid gap-3 md:hidden">
          {carbonConfig.categories.map((cat) => (
            <div
              key={cat.category}
              className="rounded-xl border border-cream-300 bg-cream-100 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-charcoal-900">{cat.label}</span>
                <span className="tabular-nums font-semibold text-forest-700">
                  {cat.carbonKg} kg CO2e
                </span>
              </div>
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    cat.source === 'assignment_baseline'
                      ? 'bg-citrus-100 text-citrus-800'
                      : 'bg-cream-200 text-charcoal-700'
                  }`}
                >
                  {cat.source === 'assignment_baseline'
                    ? 'Assignment baseline'
                    : 'Prototype assumption'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-charcoal-600">{cat.referenceNote}</p>
            </div>
          ))}
        </div>

        {/* Desktop table layout */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-cream-300 text-xs uppercase tracking-wider text-sage-600">
                <th scope="col" className="py-2.5 pr-4">Category</th>
                <th scope="col" className="py-2.5 pr-4">Reference CO2e</th>
                <th scope="col" className="py-2.5 pr-4">Classification</th>
                <th scope="col" className="py-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-300">
              {carbonConfig.categories.map((cat) => (
                <tr key={cat.category}>
                  <td className="py-3 pr-4 font-semibold text-charcoal-900">{cat.label}</td>
                  <td className="py-3 pr-4 tabular-nums font-semibold text-forest-700">
                    {cat.carbonKg} kg CO2e
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        cat.source === 'assignment_baseline'
                          ? 'bg-citrus-100 text-citrus-800'
                          : 'bg-cream-200 text-charcoal-700'
                      }`}
                    >
                      {cat.source === 'assignment_baseline'
                        ? 'Assignment baseline'
                        : 'Prototype assumption'}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-charcoal-600">{cat.referenceNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Action Factors Table */}
      <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
        <h2 className="text-lg font-semibold text-charcoal-900">
          Illustrative Action Factors
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {carbonConfig.actions.map((action) => (
            <div
              key={action.key}
              className="flex items-start justify-between gap-4 rounded-xl border border-cream-300 bg-cream-100 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-charcoal-900">{action.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                  {action.description}
                </p>
              </div>
              <span className="tabular-nums shrink-0 rounded-full bg-forest-700 px-3 py-1 text-xs font-semibold text-citrus-200">
                × {action.factor.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* In-memory storage notice */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-300 bg-sage-100/70 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
          <div className="text-sm text-charcoal-700">
            <p className="font-semibold text-charcoal-900">Temporary In-Memory Storage</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Scan sessions, the demo wallet balance, and voucher redemptions live inside server
              memory (<code className="font-mono">Map</code> stores) with no database. Restarting the
              backend server resets all session data, and uploaded images are discarded immediately
              after analysis.
            </p>
          </div>
        </div>

        <Link
          to="/scanner"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
        >
          Try the Scanner
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
