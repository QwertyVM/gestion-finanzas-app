'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Layers, Landmark, ShieldCheck, TrendingDown } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { ResumenFijosBackend } from './hooks/useFijosManager';

interface FijosHeroMetricsProps {
  resumenBase: ResumenFijosBackend | null;
  moneda: string;
  vistaActiva: 'TODOS' | 'FIJOS' | 'PRESTAMOS';
  onSelectVista: (v: 'TODOS' | 'FIJOS' | 'PRESTAMOS') => void;
}

export function FijosHeroMetrics({
  resumenBase,
  moneda,
  vistaActiva,
  onSelectVista,
}: FijosHeroMetricsProps) {
  const fijosTotal = resumenBase?.fijosTotal ?? 0;
  const fijosUSD = resumenBase?.fijosUSD ?? 0;
  const fijosConteo = resumenBase?.fijosConteo ?? 0;
  const prestamosCuota = resumenBase?.prestamosCuotaTotal ?? 0;
  const prestamosUSD = resumenBase?.prestamosUSD ?? 0;
  const prestamosConteo = resumenBase?.prestamosConteo ?? 0;
  const saldoPendiente = resumenBase?.prestamosSaldoPendiente ?? 0;
  const progresoPromedio = resumenBase?.prestamosProgresoPromedio ?? 0;
  const compromisoTotal = resumenBase?.compromisoMensualTotal ?? 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <KpiCard
        label="Compromiso Mensual Base"
        value={formatMoney(compromisoTotal, moneda)}
        icon={<ShieldCheck className="w-3.5 h-3.5" />}
        tone="indigo"
        highlighted
        active={vistaActiva === 'TODOS'}
        onClick={() => onSelectVista('TODOS')}
        subtitle={`${fijosConteo + prestamosConteo} compromisos recurrentes`}
      />

      <KpiCard
        label="Costos Fijos"
        value={formatMoney(fijosTotal, moneda)}
        icon={<Layers className="w-3.5 h-3.5" />}
        tone="sky"
        active={vistaActiva === 'FIJOS'}
        onClick={() => onSelectVista('FIJOS')}
        badge={
          fijosUSD > 0 ? (
            <StatusBadge tone="sky" size="xs" className="money-value">
              ${fijosUSD.toFixed(2)} USD
            </StatusBadge>
          ) : undefined
        }
        subtitle={`${fijosConteo} servicios y suscripciones`}
      />

      <KpiCard
        label="Cuotas Préstamos"
        value={formatMoney(prestamosCuota, moneda)}
        icon={<Landmark className="w-3.5 h-3.5" />}
        tone="lavender"
        active={vistaActiva === 'PRESTAMOS'}
        onClick={() => onSelectVista('PRESTAMOS')}
        badge={
          prestamosUSD > 0 ? (
            <StatusBadge tone="lavender" size="xs" className="money-value">
              ${prestamosUSD.toFixed(2)} USD
            </StatusBadge>
          ) : undefined
        }
        subtitle={`${prestamosConteo} ${prestamosConteo === 1 ? 'crédito activo' : 'créditos activos'}`}
      />

      <KpiCard
        label="Saldo en Préstamos"
        value={formatMoney(saldoPendiente, moneda)}
        icon={<TrendingDown className="w-3.5 h-3.5" />}
        tone="mint"
        onClick={() => onSelectVista('PRESTAMOS')}
        badge={
          prestamosConteo > 0 ? (
            <StatusBadge tone="mint" size="xs" className="money-value">
              {progresoPromedio}% pagado
            </StatusBadge>
          ) : undefined
        }
        subtitle="Capital + cuotas por liquidar"
      />
    </div>
  );
}
