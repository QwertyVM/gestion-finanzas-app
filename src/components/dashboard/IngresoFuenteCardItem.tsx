'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Briefcase, Gift, TrendingUp, Coins } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { IngresoItem } from './IngresoCardMobile';

interface IngresoFuenteCardItemProps {
  ing: IngresoItem;
  moneda: string;
}

const FUENTE_CONFIGS: Record<string, { label: string; Icon: React.ElementType; iconBg: string }> = {
  SUELDO: {
    label: 'Sueldo Planilla',
    Icon: Briefcase,
    iconBg: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border',
  },
  GRATIFICACION: {
    label: 'Gratificación',
    Icon: Gift,
    iconBg: 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border',
  },
  UTILIDADES: {
    label: 'Utilidades',
    Icon: TrendingUp,
    iconBg: 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border',
  },
};

const DEFAULT_FUENTE = {
  label: 'Ingreso Extra',
  Icon: Coins,
  iconBg: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border',
};

export function IngresoFuenteCardItem({ ing, moneda }: IngresoFuenteCardItemProps) {
  const config = FUENTE_CONFIGS[ing.tipo] || DEFAULT_FUENTE;
  const IconComponent = config.Icon;
  const gastos = ing.totalGastosAsignados || 0;
  const resto =
    ing.disponible != null ? ing.disponible : Number((ing.monto - gastos).toFixed(2));
  const gastoEfectivo = Math.max(0, ing.monto - resto);
  const pctGastado =
    ing.monto > 0 ? Math.min(100, Math.round((gastoEfectivo / ing.monto) * 100)) : 0;
  const pctLibre = ing.monto > 0 ? Math.max(0, 100 - pctGastado) : 0;
  const esDeficit = resto < 0;

  return (
    <SurfaceCard
      variant="interactive"
      padding="sm"
      className="flex flex-col justify-between space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${config.iconBg}`}
          >
            <IconComponent className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-foreground truncate" title={ing.concepto}>
              {ing.concepto}
            </h4>
            <span className="text-[10px] text-muted-foreground block truncate">{config.label}</span>
          </div>
        </div>

        <StatusBadge tone={esDeficit ? 'rose' : 'mint'} size="xs">
          {esDeficit ? 'Sobregiro' : `${pctLibre}% libre`}
        </StatusBadge>
      </div>

      <div>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block">
          Resto que te queda
        </span>
        <span
          className={`money-value text-base sm:text-lg font-bold block ${
            esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
          }`}
        >
          {formatMoney(resto, moneda)}
        </span>
      </div>

      <div className="space-y-1.5">
        <div
          className="h-1.5 w-full bg-muted rounded-full overflow-hidden flex"
          title={`${pctGastado}% asignado, ${pctLibre}% libre`}
        >
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.min(100, pctGastado)}%`,
              backgroundColor: esDeficit ? 'var(--chart-expense)' : 'var(--chart-installment)',
            }}
          />
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.max(0, pctLibre)}%`,
              backgroundColor: 'var(--chart-income)',
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] money-value text-muted-foreground">
          <span>
            Gastos: <strong className="text-foreground">{formatMoney(gastos, moneda)}</strong>
          </span>
          <span>Ingreso: {formatMoney(ing.monto, moneda)}</span>
        </div>
      </div>
    </SurfaceCard>
  );
}
