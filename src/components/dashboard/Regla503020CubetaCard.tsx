'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Check, ArrowUpRight, ArrowDownRight, ChevronDown, ChevronUp } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

interface Regla503020CubetaCardProps {
  titulo: string;
  porcentaje: number;
  monto: number;
  desvio: number;
  moneda: string;
  estaSeleccionada: boolean;
  onToggle: () => void;
  colorKey: 'sky' | 'teal' | 'purple';
}

export function Regla503020CubetaCard({
  titulo,
  porcentaje,
  monto,
  desvio,
  moneda,
  estaSeleccionada,
  onToggle,
  colorKey,
}: Regla503020CubetaCardProps) {
  const renderDesvio = (val: number) => {
    if (Math.abs(val) <= 2) {
      return (
        <StatusBadge tone="mint" size="xs">
          <Check className="w-3 h-3" /> En objetivo
        </StatusBadge>
      );
    }
    const positivo = val > 0;
    const esExcesoCritico = positivo && val > 5;
    return (
      <StatusBadge
        tone={esExcesoCritico ? 'rose' : positivo ? 'amber' : 'mint'}
        size="xs"
      >
        {positivo ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        {positivo ? `+${val}% sobre meta` : `${val}% bajo meta`}
      </StatusBadge>
    );
  };

  const colorStyles = {
    sky: {
      active: 'bg-pastel-sky-bg/80 border-pastel-sky-border ring-2 ring-pastel-sky-fg/25',
      idle: 'bg-pastel-sky-bg/40 border-pastel-sky-border/70 hover:border-pastel-sky-border',
      title: 'text-pastel-sky-fg',
    },
    teal: {
      active: 'bg-pastel-mint-bg/80 border-pastel-mint-border ring-2 ring-pastel-mint-fg/25',
      idle: 'bg-pastel-mint-bg/40 border-pastel-mint-border/70 hover:border-pastel-mint-border',
      title: 'text-pastel-mint-fg',
    },
    purple: {
      active: 'bg-pastel-lavender-bg/80 border-pastel-lavender-border ring-2 ring-pastel-lavender-fg/25',
      idle: 'bg-pastel-lavender-bg/40 border-pastel-lavender-border/70 hover:border-pastel-lavender-border',
      title: 'text-pastel-lavender-fg',
    },
  }[colorKey];

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={estaSeleccionada}
      className={`text-left w-full p-3.5 rounded-2xl border transition cursor-pointer select-none space-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        estaSeleccionada ? colorStyles.active : colorStyles.idle
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className={`font-semibold ${colorStyles.title}`}>{titulo}</span>
        {renderDesvio(desvio)}
      </div>
      <div className="text-lg font-bold text-foreground money-value">
        {porcentaje}%
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground money-value">
        <span>{formatMoney(monto, moneda)}</span>
        <span className={`text-[10px] ${colorStyles.title} font-sans font-medium inline-flex items-center gap-0.5`}>
          {estaSeleccionada ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{estaSeleccionada ? 'Ocultar' : 'Subcategorías'}</span>
        </span>
      </div>
    </button>
  );
}
