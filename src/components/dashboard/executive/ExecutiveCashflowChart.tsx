'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { SurfaceCard } from '@/components/common/SurfaceCard';

export interface FlujoSemestralItem {
  mes: string;
  periodo: string;
  Ingresos: number;
  Egresos: number;
  Libre: number;
}

interface ExecutiveCashflowChartProps {
  datos: FlujoSemestralItem[];
  moneda: string;
}

export function ExecutiveCashflowChart({ datos, moneda }: ExecutiveCashflowChartProps) {
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-popover text-popover-foreground border border-border shadow-lg rounded-xl p-3 text-xs space-y-1.5 min-w-[165px]">
        <p className="font-semibold text-foreground border-b border-border/60 pb-1 text-xs">
          {label}
        </p>
        {payload.map((entry: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
              {entry.name}:
            </span>
            <span className="money-value font-medium text-foreground text-[11px]">
              {formatMoney(entry.value, moneda)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <SurfaceCard padding="md" className="lg:col-span-7 space-y-4">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-primary" />
          <span>Flujo Próximos 6 Meses</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Comparativa mensual de ingresos, compromisos proyectados y saldo libre.
        </p>
      </div>

      <div className="h-64 w-full pt-1">
        {datos.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
            Sin datos de proyección disponibles
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="mes"
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`)}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                formatter={(value) => (
                  <span className="text-foreground font-medium text-[11px]">{value}</span>
                )}
              />
              <Bar dataKey="Ingresos" fill="var(--chart-income)" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="Egresos" fill="var(--chart-expense)" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="Libre" fill="var(--chart-available)" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </SurfaceCard>
  );
}
