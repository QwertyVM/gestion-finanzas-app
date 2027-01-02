'use client';

import React, { useEffect } from 'react';
import { formatPeriodoLabel } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Receipt, Layers, Plus, CalendarClock } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SegmentedTabs, type SegmentedTabItem } from '@/components/common/SegmentedTabs';

export type GastosVista = 'MES' | 'PROXIMO_CORTE' | 'COMPRAS_CUOTAS';

interface GastosHeaderProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior: boolean;
  prefetchMesAnterior?: () => void;
  prefetchMesSiguiente?: () => void;
  vistaActiva: GastosVista;
  setVistaActiva: (v: GastosVista) => void;
  conteoMes: number;
  conteoSiguiente: number;
  totalComprasCuotas: number;
  openRecordModal: (tipo: 'GASTO') => void;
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
  conteoMes,
  conteoSiguiente,
  totalComprasCuotas,
  openRecordModal,
}: GastosHeaderProps) {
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

  const viewTabs: SegmentedTabItem<GastosVista>[] = [
    {
      id: 'MES',
      label: 'Movimientos del Mes',
      icon: <Receipt className="w-3.5 h-3.5" />,
      badge: (
        <span className="px-1.5 py-px rounded-full text-[10px] bg-muted text-foreground font-semibold">
          {conteoMes}
        </span>
      ),
    },
    {
      id: 'PROXIMO_CORTE',
      label: 'Próximo Corte',
      icon: <CalendarClock className="w-3.5 h-3.5" />,
      badge:
        conteoSiguiente > 0 ? (
          <span className="px-1.5 py-px rounded-full text-[10px] bg-pastel-sky-bg text-pastel-sky-fg font-semibold border border-pastel-sky-border">
            {conteoSiguiente}
          </span>
        ) : undefined,
    },
    {
      id: 'COMPRAS_CUOTAS',
      label: 'Compras en Cuotas',
      icon: <Layers className="w-3.5 h-3.5" />,
      badge:
        totalComprasCuotas > 0 ? (
          <span className="px-1.5 py-px rounded-full text-[10px] bg-pastel-indigo-bg text-pastel-indigo-fg font-semibold border border-pastel-indigo-border">
            {totalComprasCuotas}
          </span>
        ) : undefined,
    },
  ];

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
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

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
    </>
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Gastos & Compras"
        badge={
          <StatusBadge tone="neutral" size="sm" className="capitalize">
            {formatPeriodoLabel(periodo)}
          </StatusBadge>
        }
        description="Control de consumos del mes, facturación post-corte y compras diferidas en cuotas."
        actions={actions}
      />
      <SegmentedTabs items={viewTabs} value={vistaActiva} onChange={setVistaActiva} />
    </div>
  );
}
