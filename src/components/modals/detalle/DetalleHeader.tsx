'use client';

import React from 'react';
import {
  CreditCard,
  Landmark,
  Home,
  Banknote,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { ClasificacionEgreso, formatFechaRegistroCompleta, getEstiloClasificacion, limpiarConceptoCuota } from '@/lib/utils';

interface DetalleHeaderProps {
  concepto: string;
  tipo: 'TARJETA' | 'DIRECTO' | 'FIJO' | 'PRESTAMO';
  clasificacion: ClasificacionEgreso;
  fechaRegistro?: string | null;
  editandoConcepto: boolean;
  conceptoEditInput: string;
  savingConcepto: boolean;
  onStartEditConcepto: () => void;
  onCancelEditConcepto: () => void;
  onChangeConceptoInput: (val: string) => void;
  onGuardarConcepto: () => void;
  onClose: () => void;
}

export function DetalleHeader({
  concepto,
  tipo,
  clasificacion,
  fechaRegistro,
  editandoConcepto,
  conceptoEditInput,
  savingConcepto,
  onStartEditConcepto,
  onCancelEditConcepto,
  onChangeConceptoInput,
  onGuardarConcepto,
  onClose,
}: DetalleHeaderProps) {
  const estilo = getEstiloClasificacion(clasificacion);
  const conceptoLimpio = limpiarConceptoCuota(concepto);
  const matchCuota = concepto?.match(/\(Cuota\s+(\d+\/\d+)\)/i);
  const cuotaTexto = matchCuota ? `Cuota ${matchCuota[1]}` : null;
  const fechaRegLabel = formatFechaRegistroCompleta(fechaRegistro);

  const getTipoLabel = () => {
    switch (tipo) {
      case 'FIJO':
        return 'Costo Fijo Mensual';
      case 'PRESTAMO':
        return 'Préstamo Bancario';
      case 'TARJETA':
        return 'Compra con Tarjeta';
      default:
        return 'Gasto Directo';
    }
  };

  const renderIcono = () => {
    switch (tipo) {
      case 'FIJO':
        return <Home className="w-4 h-4 text-pastel-sky-fg" />;
      case 'PRESTAMO':
        return <Landmark className="w-4 h-4 text-pastel-lavender-fg" />;
      case 'TARJETA':
        return <CreditCard className="w-4 h-4 text-pastel-indigo-fg" />;
      default:
        return <Banknote className="w-4 h-4 text-pastel-mint-fg" />;
    }
  };

  return (
    <div className="p-4 sm:p-5 border-b border-border/70 bg-surface-subtle/50 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-2 rounded-xl border shrink-0 ${estilo.badgeBg} ${estilo.badgeBorder}`}>
          {renderIcono()}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              {getTipoLabel()}
            </span>
            {fechaRegLabel && (
              <span className="text-[10px] text-muted-foreground/80 font-normal tabular-nums">
                · Reg. {fechaRegLabel}
              </span>
            )}
          </div>
          {!editandoConcepto ? (
            <div className="flex items-center gap-2 group flex-wrap">
              <h2 className="text-sm sm:text-base font-semibold text-foreground truncate max-w-[200px] sm:max-w-xs">
                {conceptoLimpio}
              </h2>
              {cuotaTexto && (
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-surface-subtle text-muted-foreground border border-border/70 shrink-0">
                  {cuotaTexto}
                </span>
              )}
              <button
                type="button"
                onClick={onStartEditConcepto}
                className="p-1 rounded text-muted-foreground hover:text-foreground opacity-70 group-hover:opacity-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Editar descripción"
                aria-label="Editar descripción"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onGuardarConcepto();
              }}
              className="flex items-center gap-1.5 mt-0.5"
            >
              <input
                type="text"
                value={conceptoEditInput}
                onChange={(e) => onChangeConceptoInput(e.target.value)}
                disabled={savingConcepto}
                placeholder="Descripción"
                className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring w-40 sm:w-56"
                autoFocus
              />
              <button
                type="submit"
                disabled={savingConcepto || !conceptoEditInput.trim()}
                className="btn-primary p-1.5 rounded-lg"
                title="Guardar"
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={savingConcepto}
                onClick={onCancelEditConcepto}
                className="btn-secondary p-1.5 rounded-lg"
                title="Cancelar"
              >
                <X className="w-3 h-3" />
              </button>
            </form>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Cerrar detalle"
        aria-label="Cerrar detalle"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
