'use client';

import React from 'react';
import type { SaludFinancieraKPIs } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { Home, ShoppingCart, PieChart, AlertCircle, CheckCircle2 } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface AlertasConsultorCategoriasProps {
  alertas?: SaludFinancieraKPIs['alertasCategorias'];
  moneda: string;
}

export function AlertasConsultorCategorias({ alertas, moneda }: AlertasConsultorCategoriasProps) {
  if (!alertas) return null;

  const { ratioVivienda, ratioAlimentacion, concentracionTop3, fugasHormiga } = alertas;

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Diagnóstico de Categorías &amp; Fugas de Capital
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Auditoría de umbrales esenciales, concentración Pareto y detección de microgastos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Ratio Vivienda */}
        <SurfaceCard variant="subtle" padding="sm" className="rounded-xl space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-pastel-mint-fg" /> Vivienda
            </span>
            <StatusBadge tone={ratioVivienda.estado === 'OPTIMO' ? 'mint' : 'rose'} size="xs">
              {ratioVivienda.porcentaje}% del ingreso
            </StatusBadge>
          </div>
          <div className="text-base font-bold money-value text-foreground">
            {formatMoney(ratioVivienda.monto, moneda)}
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            {ratioVivienda.aviso}
          </p>
        </SurfaceCard>

        {/* Ratio Alimentación */}
        <SurfaceCard variant="subtle" padding="sm" className="rounded-xl space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5">
              <ShoppingCart className="w-3.5 h-3.5 text-pastel-amber-fg" /> Alimentación
            </span>
            <StatusBadge tone={ratioAlimentacion.estado === 'OPTIMO' ? 'mint' : 'amber'} size="xs">
              {ratioAlimentacion.porcentaje}% del ingreso
            </StatusBadge>
          </div>
          <div className="text-base font-bold money-value text-foreground">
            {formatMoney(ratioAlimentacion.monto, moneda)}
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            {ratioAlimentacion.aviso}
          </p>
        </SurfaceCard>

        {/* Concentración Pareto */}
        <SurfaceCard variant="subtle" padding="sm" className="rounded-xl space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-pastel-indigo-fg" /> Pareto Top 3
            </span>
            <StatusBadge tone="indigo" size="xs">
              {concentracionTop3.porcentaje}%
            </StatusBadge>
          </div>
          <div className="text-xs font-semibold text-foreground truncate">
            {concentracionTop3.nombres.join(', ') || 'Sin datos'}
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            {concentracionTop3.aviso}
          </p>
        </SurfaceCard>

        {/* Fugas Hormiga */}
        <SurfaceCard variant="subtle" padding="sm" className="rounded-xl space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-pastel-lavender-fg" /> Fugas Hormiga
            </span>
            <StatusBadge tone={fugasHormiga.length > 0 ? 'lavender' : 'neutral'} size="xs">
              {fugasHormiga.length > 0 ? `${fugasHormiga.length} detectadas` : 'Controlado'}
            </StatusBadge>
          </div>
          {fugasHormiga.length === 0 ? (
            <div className="flex items-center gap-1 text-xs text-pastel-mint-fg font-medium pt-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Sin fugas recurrentes
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-xs font-bold text-foreground money-value">
                {formatMoney(fugasHormiga[0].total, moneda)} ({fugasHormiga[0].categoria})
              </div>
              <p className="text-[11px] text-muted-foreground leading-tight">
                {fugasHormiga[0].aviso}
              </p>
            </div>
          )}
        </SurfaceCard>
      </div>
    </SurfaceCard>
  );
}
