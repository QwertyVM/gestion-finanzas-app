'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Calendar } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';

interface PresupuestoOperativoHeaderProps {
  nombreMesOrigen: string;
  nombreMesDestino: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior: boolean;
  onRecargar: () => void;
}

export function PresupuestoOperativoHeader({
  nombreMesOrigen,
  nombreMesDestino,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior,
  onRecargar,
}: PresupuestoOperativoHeaderProps) {
  return (
    <PageHeader
      title="Dinero para Vivir"
      description={`Planificas tu subsistencia en ${nombreMesDestino} con el saldo de cierre de ${nombreMesOrigen}`}
      badge={
        <StatusBadge tone="mint" size="sm">
          Método de Sobres
        </StatusBadge>
      }
      className="pb-3 border-b border-border/60"
      actions={
        <>
          <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-border/70">
            <button
              type="button"
              onClick={irMesAnterior}
              disabled={!puedeIrMesAnterior}
              className="p-1.5 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition disabled:opacity-30 cursor-pointer"
              title="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-2 text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{nombreMesOrigen}</span>
            </div>
            <button
              type="button"
              onClick={irMesSiguiente}
              className="p-1.5 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition cursor-pointer"
              title="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRecargar}
            className="btn-secondary p-2.5"
            title="Actualizar datos"
            aria-label="Actualizar datos"
          >
            <RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </>
      }
    />
  );
}
