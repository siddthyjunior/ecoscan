import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const VARIANT_STYLES = {
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-700',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50/90 text-amber-950',
    icon: AlertTriangle,
    iconColor: 'text-amber-700',
  },
  success: {
    container: 'border-forest-600/25 bg-forest-50 text-forest-900',
    icon: CheckCircle2,
    iconColor: 'text-forest-700',
  },
  info: {
    container: 'border-sage-400/40 bg-sage-100/70 text-charcoal-900',
    icon: Info,
    iconColor: 'text-forest-700',
  },
};

export function StatusBanner({ variant = 'info', title, children, className = '' }) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div>
      </div>
    </div>
  );
}
