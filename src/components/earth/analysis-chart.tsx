import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { EmptyState } from '@/components/workspace/common';
interface Point { date: string; value: number; metric?: string; }
export function AnalysisChart({ series, unit }: { series?: Point[] | undefined; unit?: string | undefined }) {
  if (!series?.length) {
    return <div className="chart-panel"><EmptyState icon="data" title="No measurement series available" description="Analytical charts populate only when the backend returns real satellite measurements." /></div>;
  }
  return (
    <div className="chart-panel" aria-label="Backend measurement time series">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={series} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="2 2" />
          <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={10} />
          <YAxis stroke="var(--muted-foreground)" fontSize={10} unit={unit ? ` ${unit}` : ''} />
          <Tooltip contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', fontSize: 12 }} />
          <Area type="monotone" dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.14} strokeWidth={1.6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}