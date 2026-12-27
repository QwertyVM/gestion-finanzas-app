'use client';

import React, { useEffect } from 'react';
import { formatPeriodoLabel } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight, Receipt, Layers, Plus } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { SegmentedTabs, type SegmentedTabItem } from '@/components/common/SegmentedTabs';
import { GastosKpiStrip } from './GastosKpiStrip';

interface GastosHeaderProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior: boolean;
  prefetchMesAnterior?: () => void;
  prefetchMesSiguiente?: () => void;
  vistaActiva: 'MES' | 'COMPRAS_CUOTAS';
  setVistaActiva: (v: 'MES' | 'COMPRAS_CUOTAS') => void;
  totalComprasCuotas: number;
  openRecordModal: (tipo: 'GASTO') => void;
  totalGastosMes: number;
  totalPagadoMes: number;
  totalPendienteMes: number;
  totalSiguienteMes: number;
  moneda: string;
  filtroEstadoActual?: string;
  onSelectFiltroKpi?: (estado: string) => void;
  onScrollToSiguiente?: () => void;
}

export function GastosHeader({
  periodo,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior,
  prefetchMesAnterior,
  prefetchMesSiguiente,
  vistaActiva,
  setVistaActiva,
  totalComprasCuotas,
  openRecordModal,
  totalGastosMes,
  totalPagadoMes,
  totalPendienteMes,
  totalSiguienteMes,
  moneda,
  filtroEstadoActual,
  onSelectFiltroKpi,
  onScrollToSiguiente,
}: GastosHeaderProps) {
  const mesLabel = formatPeriodoLabel(periodo);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'n' || e.key === 'N') &&
        !['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase()) &&
        !(e.target as HTMLElement)?.isContentEditable &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        openRecordModal('GASTO');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openRecordModal]);

  const viewTabs: SegmentedTabItem<'MES' | 'COMPRAS_CUOTAS'>[] = [
    { id: 'MES', label: 'Gastos del Mes', icon: <Receipt className="w-3.5 h-3.5" /> },
    {
      id: 'COMPRAS_CUOTAS',
      label: 'Compras en Cuotas',
      icon: <Layers className="w-3.5 h-3.5 text-primary" />,
      badge:
        totalComprasCuotas > 0 ? (
          <span className="px-1.5 py-px rounded-full text-[10px] bg-pastel-indigo-bg text-pastel-indigo-fg font-semibold border border-pastel-indigo-border">
            {totalComprasCuotas}
          </span>
        ) : undefined,
    },
  ];

  return (
    <div className="space-y-4">
      <SurfaceCard
        padding="md"
        className="flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3">
          <div className="inline-flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/60">
            <button
              type="button"
              onClick={irMesAnterior}
              onMouseEnter={prefetchMesAnterior}
              disabled={!puedeIrMesAnterior}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                puedeIrMesAnterior
                  ? 'hover:bg-card text-foreground shadow-2xs cursor-pointer'
                  : 'text-muted-foreground/30 cursor-not-allowed opacity-40'
              }`}
              title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes disponible'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="px-2.5 py-0.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs sm:text-sm font-semibold text-foreground capitalize whitespace-nowrap">
                {mesLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={irMesSiguiente}
              onMouseEnter={prefetchMesSiguiente}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-card text-foreground transition cursor-pointer shadow-2xs"
              title="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center sm:text-left">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
              Gastos & Compras
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Corte al día 10 · Control diferido en cuotas
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto flex flex-wrap items-center justify-center md:justify-end gap-2.5">
          <SegmentedTabs items={viewTabs} value={vistaActiva} onChange={setVistaActiva} />

          <button
            type="button"
            onClick={() => openRecordModal('GASTO')}
            className="btn-primary px-3.5 py-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Gasto</span>
            <kbd className="hidden sm:inline-block px-1 py-px text-[9px] font-mono bg-white/20 dark:bg-black/20 rounded font-medium ml-0.5">
              N
            </kbd>
          </button>
        </div>
      </SurfaceCard>

      {vistaActiva === 'MES' && (
        <GastosKpiStrip
          totalGastosMes={totalGastosMes}
          totalPagadoMes={totalPagadoMes}
          totalPendienteMes={totalPendienteMes}
          totalSiguienteMes={totalSiguienteMes}
          moneda={moneda}
          filtroEstadoActual={filtroEstadoActual}
          onSelectFiltroKpi={onSelectFiltroKpi}
          onScrollToSiguiente={onScrollToSiguiente}
        />
      )}
    </div>
  );
}
