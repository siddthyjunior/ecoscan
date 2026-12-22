export function MetricCard({ label, value, unit, caption, icon: Icon, highlight = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 ${
        highlight
          ? 'border-forest-700/20 bg-forest-700 text-cream-50 shadow-card'
          : 'border-cream-300 bg-cream-50 text-charcoal-900 shadow-card'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`text-xs font-semibold uppercase tracking-wider ${
            highlight ? 'text-citrus-200' : 'text-sage-600'
          }`}
        >
          {label}
        </span>
        {Icon && (
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
              highlight ? 'bg-forest-600 text-citrus-200' : 'bg-sage-100 text-forest-700'
            }`}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="tabular-nums text-3xl font-semibold tracking-tight">{value}</span>
        {unit && (
          <span
            className={`text-sm font-medium ${highlight ? 'text-sage-200' : 'text-charcoal-600'}`}
          >
            {unit}
          </span>
        )}
      </div>

      {caption && (
        <p className={`mt-2 text-xs leading-relaxed ${highlight ? 'text-sage-100' : 'text-charcoal-600'}`}>
          {caption}
        </p>
      )}
    </div>
  );
}
