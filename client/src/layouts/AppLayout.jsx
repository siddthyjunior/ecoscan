import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Camera, Coins, Gift, LayoutDashboard, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useWallet } from '../context/WalletContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/scanner', label: 'Scanner', icon: Camera },
  { to: '/rewards', label: 'Rewards', icon: Gift },
  { to: '/how-it-works', label: 'How It Works', icon: BookOpen },
];

export function AppLayout({ children }) {
  const { wallet, health } = useWallet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined;
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-cream-100 text-charcoal-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-forest-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream-50"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-30 border-b border-cream-300 bg-cream-50/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-3 group">
            <BrandLogo className="h-9 w-9 transition-transform duration-200 group-hover:scale-105" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-forest-800">EcoScan</span>
                <span className="hidden rounded-full border border-cream-300 bg-cream-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sage-600 sm:inline-block">
                  {health.recognitionMode === 'groq' ? 'Groq API' : 'Demo Mode'}
                </span>
              </div>
              <p className="hidden text-xs text-charcoal-600 md:block">
                Understand your wardrobe. Make better choices.
              </p>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-forest-700 text-cream-50'
                      : 'text-charcoal-700 hover:bg-cream-200 hover:text-charcoal-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Wallet Pill & Mobile Menu Button */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/rewards"
              className="inline-flex items-center gap-2 rounded-full border border-forest-700/15 bg-citrus-100 px-3.5 py-1.5 text-sm font-semibold text-citrus-800 transition hover:bg-citrus-200"
              title="Demo Wallet Eco-Points Balance"
            >
              <Coins className="h-4 w-4 text-forest-700" />
              <span className="tabular-nums">{wallet.pointsBalance}</span>
              <span className="text-xs font-medium">pts</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex rounded-xl border border-cream-300 bg-cream-100 p-2 text-charcoal-900 md:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-cream-300 bg-cream-50 px-4 py-3 md:hidden"
            aria-label="Mobile"
          >
            <div className="grid gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-forest-700 text-cream-50'
                        : 'text-charcoal-700 hover:bg-cream-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-cream-300 bg-cream-50/80 py-6 text-xs text-charcoal-600">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 sm:flex-row sm:items-center sm:px-6">
          <p>
            <strong className="font-semibold text-forest-800">EcoScan</strong> — Educational wardrobe
            carbon footprint estimator. Figures are illustrative reference estimates, not verified LCAs.
          </p>
          <p className="text-charcoal-600">
            Session storage: In-memory demo wallet (resets on server restart).
          </p>
        </div>
      </footer>
    </div>
  );
}
