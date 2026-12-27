'use client';

import React from 'react';
import Link from 'next/link';
import type { ResumenDeudaTarjetas } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { CreditCard, ArrowRight, Coins } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ExecutiveTarjetaDeudaCard } from './ExecutiveTarjetaDeudaCard';

interface ExecutiveTarjetasDeudaSectionProps {
  resumenTarjetas?: ResumenDeudaTarjetas | null;
  moneda: string;
}

export function ExecutiveTarjetasDeudaSection({
  resumenTarjetas,
  moneda,
}: ExecutiveTarjetasDeudaSectionProps) {
  if (!resumenTarjetas || resumenTarjetas.tarjetas.length === 0) return null;

  const { tarjetas, totales, tipoCambioUSD } = resumenTarjetas;

  return (
    <SurfaceCard padding="md" className="space-y-4">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Deuda por Tarjeta de Crédito (S/ y $ USD)
              </h2>
              <StatusBadge tone="sky" size="xs" className="money-value">
                <Coins className="w-3 h-3" />
                <span>TC {moneda} {tipoCambioUSD.toFixed(2)}</span>
              </StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pendiente del mes actual y saldo total acumulado (incluyendo próximo corte y cuotas futuras).
            </p>
          </div>
        </div>

        <Link
          href="/gastos"
          className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0 self-start sm:self-auto"
        >
          <span>Gestionar gastos</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Totales consolidados de todas las tarjetas en Soles y Dólares */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-pastel-amber-bg/50 border border-pastel-amber-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-pastel-amber-fg block">
              Total por pagar este mes
            </span>
            <span className="money-value text-xl font-bold text-foreground">
              {formatMoney(totales.mesActualPendiente.totalSoles, moneda)}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="neutral" size="sm" className="money-value bg-card">
              Soles: {formatMoney(totales.mesActualPendiente.soles, moneda)}
            </StatusBadge>
            <StatusBadge tone="sky" size="sm" className="money-value">
              USD: {formatMoney(totales.mesActualPendiente.dolaresUSD, '$')}
            </StatusBadge>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-pastel-indigo-bg/50 border border-pastel-indigo-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-pastel-indigo-fg block">
              Deuda total acumulada en tarjetas
            </span>
            <span className="money-value text-xl font-bold text-foreground">
              {formatMoney(totales.deudaTotalAcumulada.totalSoles, moneda)}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="neutral" size="sm" className="money-value bg-card">
              Soles: {formatMoney(totales.deudaTotalAcumulada.soles, moneda)}
            </StatusBadge>
            <StatusBadge tone="sky" size="sm" className="money-value">
              USD: {formatMoney(totales.deudaTotalAcumulada.dolaresUSD, '$')}
            </StatusBadge>
          </div>
        </div>
      </div>

      {/* Grid de tarjetas individuales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {tarjetas.map((tarjeta) => (
          <ExecutiveTarjetaDeudaCard key={tarjeta.id} tarjeta={tarjeta} moneda={moneda} />
        ))}
      </div>
    </SurfaceCard>
  );
}
