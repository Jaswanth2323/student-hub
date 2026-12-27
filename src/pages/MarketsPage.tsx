import { useState, useEffect } from 'react';
import { ExternalLink, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { MARKET_API_URL } from '../lib/supabase';
import { MARKET_OFFICIAL_LINKS } from '../data/upsc';
import { PageHeader } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

interface MarketQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

export function MarketsPage() {
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketData = async () => {
    if (!MARKET_API_URL) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(MARKET_API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { quotes?: MarketQuote[]; updatedAt?: string };
      setQuotes(Array.isArray(data.quotes) ? data.quotes : []);
      setUpdatedAt(data.updatedAt || new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch market feed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (MARKET_API_URL) void fetchMarketData();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Community"
        title="Market Information & Financial Literacy"
        subtitle="Verified Indian exchange portals and SEBI investor education. Live index prices appear only when a genuine data proxy is connected."
        actions={
          MARKET_API_URL ? (
            <button type="button" onClick={() => void fetchMarketData()} disabled={loading} className="sh-btn-secondary text-xs">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          ) : undefined
        }
      />

      {!MARKET_API_URL ? (
        <div
          className="flex items-start gap-3 rounded-2xl border p-4 text-xs text-[var(--text-secondary)]"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <div className="text-sm font-semibold text-[var(--text)]">Live Market Data Feed Not Connected</div>
            <p className="mt-1 leading-relaxed">
              Student Hub never fabricates live NIFTY, SENSEX, or stock prices. Configure a server-side market data proxy via <code>VITE_MARKET_API_URL</code> (returning JSON <code>{`{ quotes, updatedAt }`}</code>) to display live ticks with timestamps, or check official exchange links below.
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-300">
          Could not load live market quotes: {error}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quotes.map((q) => (
              <div key={q.symbol} className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)]">{q.symbol}</span>
                  <TrendingUp className="h-4 w-4" style={{ color: q.changePercent >= 0 ? 'var(--success)' : 'var(--danger)' }} />
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--text)]">{q.name}</div>
                <div className="mt-2 text-2xl font-bold text-[var(--text)]">
                  ₹{q.price.toLocaleString('en-IN')}
                </div>
                <div className={`text-xs font-semibold ${q.changePercent >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {q.changePercent >= 0 ? '+' : ''}
                  {q.changePercent.toFixed(2)}%
                </div>
              </div>
            ))}
          </div>
          {updatedAt && (
            <p className="text-[11px] text-[var(--text-muted)]">
              Last updated: {new Date(updatedAt).toLocaleString('en-IN')}
            </p>
          )}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text)]">
          Official Indian Exchanges &amp; Financial Literacy
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MARKET_OFFICIAL_LINKS.map((item) => (
            <a
              key={item.title}
              href={safeUrl(item.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card glass-card-hover group flex flex-col justify-between p-5"
            >
              <div>
                <h3 className="text-base font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[var(--text-muted)]">{item.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--accent-text)' }}>
                <span>Open official resource</span>
                <ExternalLink className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
