import { useState } from 'react';
import { Plus, Receipt, Sparkles, Trash2 } from 'lucide-react';
import { formatKgExact, formatTimestamp } from '../utils/formatters';
import { StatusBanner } from './StatusBanner';

export function ImpactReceipt({
  scan,
  items,
  totalFootprintKg,
  previewUrl,
  availableCategories,
  locked,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
}) {
  const [newCategory, setNewCategory] = useState(availableCategories?.[0]?.category || '');
  const [newName, setNewName] = useState('');

  function handleAddSubmit(e) {
    e.preventDefault();
    if (locked) {
      return;
    }
    onAddItem({
      category: newCategory || availableCategories?.[0]?.category,
      name: newName.trim(),
    });
    setNewName('');
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-cream-300 bg-cream-50 shadow-receipt">
      {/* Receipt top header */}
      <div className="border-b border-cream-300 bg-cream-200/60 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest-700 text-citrus-200">
              <Receipt className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-sage-600">
                EcoScan Digital Receipt
              </p>
              <h2 className="text-lg font-semibold text-charcoal-900">
                Garment Carbon Impact Breakdown
              </h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              scan.isDemo
                ? 'border border-amber-300 bg-amber-50 text-amber-900'
                : 'border border-forest-600/25 bg-citrus-100 text-citrus-800'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {scan.isDemo ? 'Demo Recognition' : 'Groq Vision'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-charcoal-600">
          <span>SCAN ID: {scan.scanId.slice(0, 8).toUpperCase()}</span>
          <span>TIME: {formatTimestamp(scan.createdAt)}</span>
          <span>ITEMS: {items.length}</span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        <StatusBanner
          variant={scan.isDemo ? 'warning' : 'info'}
          title={scan.isDemo ? 'Simulated Demo Recognition' : 'Live Vision Recognition'}
        >
          {scan.recognitionNotice}
        </StatusBanner>

        {/* Itemised ledger */}
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="receipt-divider pb-4 last:bg-none last:pb-0"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={`${item.name} upload preview`}
                    className="h-16 w-16 shrink-0 rounded-xl border border-cream-300 object-cover bg-cream-200"
                  />
                )}

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-sage-600">#{idx + 1}</span>
                        {locked ? (
                          <h3 className="text-base font-semibold text-charcoal-900">{item.name}</h3>
                        ) : (
                          <input
                            type="text"
                            value={item.name}
                            maxLength={80}
                            aria-label={`Garment ${idx + 1} name`}
                            onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                            className="rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-base font-semibold text-charcoal-900 transition hover:border-cream-300 focus:border-forest-600 focus:bg-white"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-charcoal-600">{item.description}</p>
                    </div>

                    <div className="text-right">
                      <p className="tabular-nums text-lg font-semibold text-forest-700">
                        {formatKgExact(item.carbonKg)} <span className="text-xs font-medium">kg CO2e</span>
                      </p>
                      <span className="inline-block rounded-md bg-sage-100 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                        {item.confidence}% confidence
                      </span>
                    </div>
                  </div>

                  {/* Category correction & reference note */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="text-xs font-medium text-charcoal-600">
                        Category:
                        <select
                          disabled={locked}
                          value={item.category}
                          onChange={(e) => onUpdateItem(item.id, { category: e.target.value })}
                          className="ml-2 rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs font-semibold text-charcoal-900 focus:border-forest-600 disabled:bg-cream-200 disabled:text-charcoal-600"
                        >
                          {availableCategories.map((cat) => (
                            <option key={cat.category} value={cat.category}>
                              {cat.label} ({cat.carbonKg} kg)
                            </option>
                          ))}
                        </select>
                      </label>

                      {item.material && (
                        <span className="rounded-lg border border-cream-300 bg-cream-100 px-2.5 py-1 text-xs text-charcoal-700">
                          Material: {item.material}
                        </span>
                      )}

                      <span className="rounded-lg bg-cream-200 px-2 py-0.5 text-[11px] font-medium text-charcoal-600">
                        {item.factorSource === 'assignment_baseline'
                          ? 'Assignment baseline'
                          : 'Prototype assumption'}
                      </span>
                    </div>

                    {!locked && items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name} from receipt`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-700 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-charcoal-600">
                    Reference basis: {item.referenceNote}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add garment row (useful in Demo mode or multi-garment outfits) */}
        {!locked && (
          <form
            onSubmit={handleAddSubmit}
            className="rounded-xl border border-dashed border-sage-400/70 bg-cream-100/80 p-3.5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              {scan.isDemo ? 'Add or refine garments (Demo Mode)' : 'Add another visible garment'}
            </p>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <select
                value={newCategory || availableCategories?.[0]?.category || ''}
                onChange={(e) => setNewCategory(e.target.value)}
                aria-label="New garment category"
                className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm font-medium text-charcoal-900 focus:border-forest-600"
              >
                {availableCategories.map((cat) => (
                  <option key={cat.category} value={cat.category}>
                    {cat.label} ({cat.carbonKg} kg CO2e)
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Optional garment label (e.g. Navy Jacket)"
                maxLength={80}
                className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-600/60 focus:border-forest-600"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage-200 px-4 py-2 text-sm font-semibold text-forest-800 transition hover:bg-forest-700 hover:text-cream-50"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </div>
          </form>
        )}

        {/* Total footprint footer */}
        <div className="rounded-xl border border-forest-700/15 bg-forest-50 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                Combined Estimated Carbon Footprint
              </p>
              <p className="mt-0.5 text-xs text-charcoal-600">
                Calculated independently by EcoScan as the sum of category reference values ({items.length}{' '}
                {items.length === 1 ? 'garment' : 'garments'}).
              </p>
            </div>
            <p className="tabular-nums text-2xl font-bold text-forest-700">
              {formatKgExact(totalFootprintKg)}{' '}
              <span className="text-sm font-semibold">kg CO2e</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
