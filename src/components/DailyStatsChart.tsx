import type { DailyDomainStats } from "../lib/storage";

export function DailyStatsChart({ stats }: { stats: DailyDomainStats }) {
  const rows = Object.entries(stats.domains)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  const maximum = Math.max(1, ...rows.map(([, count]) => count));
  const total = Object.values(stats.domains).reduce((sum, count) => sum + count, 0);
  if (!rows.length) {
    return <p className="rounded-xl bg-stone-100 p-4 text-sm text-stone-600">No page visits recorded today.</p>;
  }
  return (
    <div>
      <div className="mb-5 flex items-end justify-between">
        <div><span className="text-sm text-stone-500">Page views today</span><strong className="block text-4xl text-evergreen">{total}</strong></div>
        <span className="text-sm text-stone-500">{rows.length} domain{rows.length === 1 ? "" : "s"} shown</span>
      </div>
      <div className="space-y-3" role="img" aria-label={`Bar chart of today's page views by domain. ${total} total views.`}>
        {rows.map(([domain, count]) => (
          <div key={domain} className="grid grid-cols-[minmax(100px,1fr)_3fr_38px] items-center gap-3">
            <span className="truncate text-sm font-semibold" title={domain}>{domain}</span>
            <div className="h-7 overflow-hidden rounded-lg bg-stone-100">
              <div className="flex h-full min-w-1 items-center rounded-lg bg-evergreen transition-all" style={{ width: `${Math.max(4, count / maximum * 100)}%` }} role="progressbar" aria-label={`${domain}: ${count} views`} aria-valuemin={0} aria-valuemax={maximum} aria-valuenow={count} />
            </div>
            <strong className="text-right tabular-nums">{count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
