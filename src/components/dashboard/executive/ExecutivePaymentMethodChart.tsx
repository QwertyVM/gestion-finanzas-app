'use client';

import React, { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import type { AnalisisMediosPagoDetallado } from '@/lib/finanzas-service';
import { CreditCard, Wallet } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { ExecutivePaymentMethodBreakdown } from './ExecutivePaymentMethodBreakdown';

interface ExecutivePaymentMethodChartProps {
  analisis?: AnalisisMediosPagoDetallado;
  moneda: string;
}

type ModoVista = 'CANALES' | 'RESUMEN';

export function ExecutivePaymentMethodChart({
  analisis,
  moneda,
}: ExecutivePaymentMethodChartProps) {
  const [modo, setModo] = useState<ModoVista>('CANALES');
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);

  const canales = analisis?.canales || [];
  const resumenTipo = analisis?.resumenTipo || [];
  const chartData =
    modo === 'CANALES'
      ? canales.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          total: c.total,
          porcentaje: c.porcentaje,
          conteo: c.conteo,
          color: c.color,
          montoUSD: c.montoUSD,
        }))
      : resumenTipo.map((r) => ({
          id: r.id,
          nombre: r.label,
          total: r.total,
          porcentaje: r.porcentaje,
          conteo: r.conteo,
          color: r.color,
          montoUSD: 0,
        }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0].payload;
    return (
      <div className="bg-popover text-popover-foreground border border-border shadow-lg rounded-xl p-2.5 text-xs space-y-1 min-w-[175px]">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
          <span>{item.nombre}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <span className="money-value font-bold text-foreground">{formatMoney(item.total, moneda)}</span>
          <span className="text-muted-foreground money-value text-[11px]">{item.porcentaje}%</span>
        </div>
        <div className="text-[10px] text-muted-foreground">
          {item.conteo} {item.conteo === 1 ? 'movimiento' : 'movimientos'}
          {item.montoUSD > 0 ? ` · Incluye $${item.montoUSD.toFixed(2)} USD` : ''}
        </div>
      </div>
    );
  };

  return (
    <SurfaceCard padding="md" className="lg:col-span-7 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-primary" />
              <span>Gasto por Medio de Pago</span>
            </h2>
            {analisis?.medioPrincipal && (
              <StatusBadge tone="indigo" size="xs">
                Principal: {analisis.medioPrincipal.nombre} ({analisis.medioPrincipal.porcentaje}%)
              </StatusBadge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tarjetas de crédito individuales, efectivo, transferencias y débitos.
          </p>
        </div>

        <div className="inline-flex items-center gap-0.5 bg-muted/70 p-0.5 rounded-xl border border-border/60 text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setModo('CANALES');
              setSeleccionadoId(null);
            }}
            className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
              modo === 'CANALES'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Por tarjeta / canal
          </button>
          <button
            type="button"
            onClick={() => {
              setModo('RESUMEN');
              setSeleccionadoId(null);
            }}
            className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
              modo === 'RESUMEN'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Crédito vs Directo
          </button>
        </div>
      </div>

      {chartData.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="w-5 h-5" />}
          tone="indigo"
          title="Sin egresos en este periodo"
          description="Cuando registres gastos o compromisos del mes verás aquí el desglose por medio de pago."
        />
      ) : (
        <div className="space-y-4">
          <div style={{ height: Math.max(185, chartData.length * 44) }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="nombre"
                  width={126}
                  tick={{ fontSize: 11, fill: 'var(--foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--chart-grid)' }} />
                <Bar
                  dataKey="total"
                  radius={[0, 8, 8, 0]}
                  barSize={24}
                  onClick={(entry) => {
                    if (modo === 'CANALES' && entry?.id) {
                      setSeleccionadoId((prev) => (prev === entry.id ? null : entry.id));
                    }
                  }}
                  className={modo === 'CANALES' ? 'cursor-pointer' : ''}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.color}
                      fillOpacity={!seleccionadoId || seleccionadoId === entry.id ? 0.9 : 0.35}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ExecutivePaymentMethodBreakdown
            canales={canales}
            seleccionadoId={seleccionadoId}
            onSelect={setSeleccionadoId}
            moneda={moneda}
          />
        </div>
      )}
    </SurfaceCard>
  );
}
