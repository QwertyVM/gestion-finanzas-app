'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Minus, Equal, ShieldCheck, AlertTriangle, Sparkles } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

interface BridgeCashFlowCardProps {
  nombreMesOrigen: string;
  nombreMesDestino: string;
  ingresosCierre: number;
  compromisosCierre: {
    total: number;
    totalOriginal?: number;
    adelantado?: number;
    fijos: number;
    prestamos: number;
    cuotas: number;
    variables: number;
  };
  capitalOperativo: number;
  estadoSalud: 'OPTIMO' | 'ADECUADO' | 'AJUSTADO' | 'DEFICIT';
  moneda: string;
}

const SALUD_CONFIG: Record<
  BridgeCashFlowCardProps['estadoSalud'],
  { label: string; tone: PastelTone; icon: typeof ShieldCheck }
> = {
  OPTIMO: { label: 'Holgado / Saludable', tone: 'mint', icon: ShieldCheck },
  ADECUADO: { label: 'Flujo Adecuado', tone: 'sky', icon: ShieldCheck },
  AJUSTADO: { label: 'Margen Ajustado', tone: 'amber', icon: AlertTriangle },
  DEFICIT: { label: 'Déficit / Sobregiro', tone: 'rose', icon: AlertTriangle },
};

export function BridgeCashFlowCard({
  nombreMesOrigen,
  nombreMesDestino,
  ingresosCierre,
  compromisosCierre,
  capitalOperativo,
  estadoSalud,
  moneda,
}: BridgeCashFlowCardProps) {
  const salud = SALUD_CONFIG[estadoSalud];
  const SaludIcon = salud.icon;

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-border/60">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Puente de Cierre a Subsistencia
          </span>
          <StatusBadge tone="mint" size="xs" className="font-mono">
            Ingresos − Egresos = Dinero para Vivir
          </StatusBadge>
        </div>

        <StatusBadge tone={salud.tone} size="sm">
          <SaludIcon className="w-3.5 h-3.5" />
          <span>{salud.label}</span>
        </StatusBadge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-center">
        {/* 1. Ingresos al cierre de mes */}
        <div className="md:col-span-2 p-3.5 rounded-xl bg-surface-subtle border border-border/70 space-y-1">
          <span className="text-[11px] uppercase font-semibold tracking-wider text-muted-foreground block">
            1. Ingresos Cierre ({nombreMesOrigen})
          </span>
          <div className="money-value text-lg sm:text-xl font-bold text-foreground">
            {formatMoney(ingresosCierre, moneda)}
          </div>
          <span className="text-[11px] text-muted-foreground block truncate">
            Sueldo + entradas recibidas
          </span>
        </div>

        {/* Operador Menos */}
        <div className="hidden md:flex justify-center text-muted-foreground">
          <div className="w-7 h-7 rounded-full bg-muted border border-border/60 flex items-center justify-center">
            <Minus className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 2. Compromisos liquidados */}
        <div className="md:col-span-2 p-3.5 rounded-xl bg-surface-subtle border border-border/70 space-y-1">
          <span className="text-[11px] uppercase font-semibold tracking-wider text-muted-foreground block">
            2. Compromisos a Liquidar
          </span>
          <div className="money-value text-lg sm:text-xl font-bold text-pastel-amber-fg">
            {formatMoney(compromisosCierre.total, moneda)}
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1 flex-wrap truncate">
            {Boolean(compromisosCierre.adelantado && compromisosCierre.adelantado > 0) ? (
              <span className="inline-flex items-center gap-1 text-pastel-lavender-fg font-medium">
                <Sparkles className="w-3 h-3 shrink-0" />
                {formatMoney(compromisosCierre.adelantado || 0, moneda)} ya adelantado
              </span>
            ) : (
              <span>Fijos + deuda del mes</span>
            )}
          </div>
        </div>

        {/* Operador Igual */}
        <div className="hidden md:flex justify-center text-muted-foreground">
          <div className="w-7 h-7 rounded-full bg-muted border border-border/60 flex items-center justify-center">
            <Equal className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 3. Resto para vivir */}
        <div
          className={`md:col-span-2 p-3.5 rounded-xl border shadow-2xs space-y-1 ${
            estadoSalud === 'DEFICIT'
              ? 'bg-pastel-rose-bg/80 border-pastel-rose-border'
              : 'bg-pastel-mint-bg/80 border-pastel-mint-border'
          }`}
        >
          <span
            className={`text-[11px] uppercase font-bold tracking-wider block ${
              estadoSalud === 'DEFICIT' ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
            }`}
          >
            3. Dinero para Vivir ({nombreMesDestino})
          </span>
          <div
            className={`money-value text-xl sm:text-2xl font-extrabold ${
              estadoSalud === 'DEFICIT' ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
            }`}
          >
            {formatMoney(capitalOperativo, moneda)}
          </div>
          <span className="text-[11px] text-muted-foreground block truncate">
            Saldo disponible para subsistir
          </span>
        </div>
      </div>
    </SurfaceCard>
  );
}
