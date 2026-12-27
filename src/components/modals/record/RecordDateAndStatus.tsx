'use client';

import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import type { TipoRecordModal } from '@/context/FinanzasContext';

interface RecordDateAndStatusProps {
  tipoActivo: TipoRecordModal;
  fecha: string;
  setFecha: (f: string) => void;
  setQuickDate: (m: 'HOY' | 'AYER') => void;
  ingresoRecibido: boolean;
  setIngresoRecibido: (r: boolean) => void;
  estadoGasto: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO';
  setEstadoGasto: (e: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO') => void;
}

export function RecordDateAndStatus({
  tipoActivo,
  fecha,
  setFecha,
  setQuickDate,
  ingresoRecibido,
  setIngresoRecibido,
  estadoGasto,
  setEstadoGasto,
}: RecordDateAndStatusProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
      {/* Fecha con botones de acceso rápido */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-foreground">Fecha:</label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setQuickDate('HOY')}
              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary hover:bg-secondary/80 text-foreground font-medium transition cursor-pointer"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => setQuickDate('AYER')}
              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary hover:bg-secondary/80 text-foreground font-medium transition cursor-pointer"
            >
              Ayer
            </button>
          </div>
        </div>

        <input
          type="date"
          required
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-surface-subtle/60 border border-input text-foreground text-xs outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Estado Inicial */}
      {tipoActivo === 'INGRESO' ? (
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Estado:</label>
          <div className="grid grid-cols-2 gap-1.5 h-[34px]">
            <button
              type="button"
              onClick={() => setIngresoRecibido(true)}
              className={`rounded-xl text-xs border transition flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                ingresoRecibido
                  ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border font-semibold'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground font-medium'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-pastel-mint-fg" />
              <span>Recibido</span>
            </button>
            <button
              type="button"
              onClick={() => setIngresoRecibido(false)}
              className={`rounded-xl text-xs border transition flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                !ingresoRecibido
                  ? 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border font-semibold'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground font-medium'
              }`}
            >
              <Clock className="w-3 h-3 text-pastel-amber-fg" />
              <span>Esperado</span>
            </button>
          </div>
        </div>
      ) : tipoActivo === 'GASTO' ? (
        <div className="space-y-1.5 flex flex-col justify-end">
          <label className="text-xs font-medium text-foreground">Estado inicial:</label>
          <div className="h-[34px] px-3 rounded-xl bg-pastel-amber-bg border border-pastel-amber-border text-pastel-amber-fg text-xs font-semibold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              <span>Pendiente</span>
            </span>
            <span className="text-[10px] opacity-80 font-normal">Por liquidar</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
