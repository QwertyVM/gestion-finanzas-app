'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, Save, X } from 'lucide-react';
import type { PlanillaCelda, PlanillaIngresoPeriodo } from '@/lib/finanzas/planilla-types';
import type { MonedaDetalleInfo } from '@/components/modals/ModalDetalleGasto';
import type { ActiveCellPopover } from './hooks/usePlanillaFinanciera';
import { PlanillaCellEstadoButtons } from './PlanillaCellEstadoButtons';

interface PlanillaCellEditorPopoverProps {
  active: ActiveCellPopover | null;
  moneda: string;
  tipoCambioGlobal: number;
  ingresosPeriodo: PlanillaIngresoPeriodo[];
  mutating: boolean;
  loadingDetalle: boolean;
  onClose: () => void;
  onGuardarMonto: (celda: PlanillaCelda, nuevoMontoPEN: number, monedaInfo?: MonedaDetalleInfo) => Promise<void>;
  onCambiarEstado: (celda: PlanillaCelda, estado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO') => Promise<void>;
  onReasignarIngreso: (celda: PlanillaCelda, ingresoId: string | null) => Promise<void>;
  onAbrirDetalle: (celda: PlanillaCelda) => Promise<void>;
}

export function PlanillaCellEditorPopover({
  active,
  moneda,
  tipoCambioGlobal,
  ingresosPeriodo,
  mutating,
  loadingDetalle,
  onClose,
  onGuardarMonto,
  onCambiarEstado,
  onReasignarIngreso,
  onAbrirDetalle,
}: PlanillaCellEditorPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const esUSD = active?.celda.monedaOriginal === 'USD' && Boolean(active.celda.montoOriginal);
  const tc = active?.celda.tipoCambio || tipoCambioGlobal || 4;
  const [valorInput, setValorInput] = useState('');

  useEffect(() => {
    if (!active) return;
    const base =
      active.celda.monedaOriginal === 'USD' && active.celda.montoOriginal
        ? active.celda.montoOriginal
        : active.celda.monto;
    setValorInput(String(base));
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) onClose();
    };
    const onViewportChange = () => onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onViewportChange, { passive: true });
    window.addEventListener('resize', onViewportChange);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onViewportChange);
      window.removeEventListener('resize', onViewportChange);
      document.removeEventListener('mousedown', onDown);
    };
  }, [active, onClose]);

  if (!active) return null;

  const { celda, concepto, anchorRect } = active;
  const popWidth = 288;
  const popHeight = ingresosPeriodo.length > 1 ? 292 : 232;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const left = Math.max(12, Math.min(anchorRect.left, vw - popWidth - 12));
  const openAbove = anchorRect.bottom + popHeight + 12 > vh && anchorRect.top > popHeight;
  const top = openAbove ? Math.max(12, anchorRect.top - popHeight - 6) : anchorRect.bottom + 6;

  const handleSubmitMonto = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(valorInput);
    if (Number.isNaN(num) || num < 0) return;
    if (esUSD) {
      const pen = Number((num * tc).toFixed(2));
      await onGuardarMonto(celda, pen, { monedaOriginal: 'USD', montoOriginal: num, tipoCambio: tc });
    } else {
      await onGuardarMonto(celda, Number(num.toFixed(2)), { monedaOriginal: 'PEN', montoOriginal: null });
    }
  };

  return (
    <div
      ref={popoverRef}
      style={{ top, left, width: popWidth }}
      className="fixed z-50 rounded-xl bg-popover border border-border shadow-xl p-3 space-y-3 text-popover-foreground transition-opacity"
    >
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-border/60">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground truncate">{concepto}</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {celda.periodo}
            {celda.categoria ? ` · ${celda.categoria}` : ''}
            {celda.cuotaActual && celda.totalCuotas ? ` · ${celda.cuotaActual}/${celda.totalCuotas}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar editor"
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <PlanillaCellEstadoButtons
        celda={celda}
        ingresosPeriodo={ingresosPeriodo}
        mutating={mutating}
        onCambiarEstado={onCambiarEstado}
        onReasignarIngreso={onReasignarIngreso}
      />

      <form onSubmit={handleSubmitMonto} className="space-y-1.5 pt-1 border-t border-border/50">
        <label className="text-[11px] font-medium text-muted-foreground flex items-center justify-between">
          <span>{esUSD ? 'Monto en USD ($)' : `Monto (${moneda})`}</span>
          {esUSD && !Number.isNaN(parseFloat(valorInput)) && (
            <span className="text-teal-600 dark:text-teal-400 font-semibold tabular-nums">
              ≈ {moneda} {(parseFloat(valorInput) * tc).toFixed(2)}
            </span>
          )}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            step="0.01"
            min="0"
            value={valorInput}
            onChange={(e) => setValorInput(e.target.value)}
            autoFocus
            className="flex-1 h-8 px-2.5 rounded-lg bg-muted/50 border border-border text-sm font-semibold tabular-nums text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={mutating}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {mutating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Guardar
          </button>
        </div>
      </form>

      <button
        type="button"
        disabled={loadingDetalle}
        onClick={async () => {
          await onAbrirDetalle(celda);
          onClose();
        }}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-border/70 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-60 transition cursor-pointer"
      >
        {loadingDetalle ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <ExternalLink className="w-3.5 h-3.5" />
        )}
        {loadingDetalle ? 'Cargando detalle...' : 'Abrir detalle completo'}
      </button>
    </div>
  );
}
