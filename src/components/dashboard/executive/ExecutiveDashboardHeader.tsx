'use client';

import React from 'react';
import Link from 'next/link';
import { formatPeriodoLabel } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ExecutiveDashboardHeaderProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior: boolean;
  prefetchMesAnterior: () => void;
  prefetchMesSiguiente: () => void;
  esMesEspecial: boolean;
  labelEspecial: string;
  porcentajeLiquidado: number;
}

export function ExecutiveDashboardHeader({
  periodo,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior,
  prefetchMesAnterior,
  prefetchMesSiguiente,
  esMesEspecial,
  labelEspecial,
  porcentajeLiquidado,
}: ExecutiveDashboardHeaderProps) {
  const badges = (
    <>
      <StatusBadge tone="neutral" size="sm" className="capitalize">
        {formatPeriodoLabel(periodo)}
      </StatusBadge>
      <StatusBadge tone={porcentajeLiquidado >= 80 ? 'mint' : 'indigo'} size="xs" className="money-value">
        <CheckCircle2 className="w-3 h-3" />
        <span>{porcentajeLiquidado}% liquidado</span>
      </StatusBadge>
      {esMesEspecial && labelEspecial && (
        <StatusBadge tone="amber" size="xs">
          <Sparkles className="w-3 h-3" />
          <span>{labelEspecial}</span>
        </StatusBadge>
      )}
    </>
  );

  const actions = (
    <>
      <div className="md:hidden inline-flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-medium border border-border/60">
        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`p-1.5 rounded-lg transition ${
            puedeIrMesAnterior
              ? 'hover:text-foreground text-muted-foreground cursor-pointer'
              : 'text-muted-foreground/30 cursor-not-allowed opacity-40'
          }`}
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="capitalize px-2 text-foreground font-semibold">
          {formatPeriodoLabel(periodo)}
        </span>
        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="p-1.5 hover:text-foreground text-muted-foreground rounded-lg transition cursor-pointer"
          title="Mes siguiente"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <Link href="/finanzas-mes" className="hidden md:inline-flex btn-primary px-3.5 py-2">
        <span>Finanzas del Mes</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </>
  );

  return (
    <PageHeader
      title="Dashboard"
      description="Resumen ejecutivo de flujo, medios de pago, categorías y compromisos clave."
      badge={badges}
      actions={actions}
    />
  );
}
