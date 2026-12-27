'use client';

import React from 'react';
import { Pencil, Trash2, Check } from 'lucide-react';

interface FijoAccionesProps {
  id: string;
  concepto: string;
  estado?: string;
  isLoading: boolean;
  onToggleEstado?: (id: string, nuevoEstado: string) => void;
  onEditar: () => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function FijoAcciones({
  id,
  concepto,
  estado,
  isLoading,
  onToggleEstado,
  onEditar,
  onEliminar,
}: FijoAccionesProps) {
  const isPagado = estado === 'PAGADO';
  const isAdelantado = estado === 'ADELANTADO';

  return (
    <div
      className="flex items-center justify-end gap-1.5 whitespace-nowrap"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Botón Adelantar (si aplica estado en contexto mensual) */}
      {onToggleEstado && (
        <button
          type="button"
          onClick={() => onToggleEstado(id, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')}
          disabled={isLoading}
          className={`h-6.5 px-2 rounded-lg text-[11px] transition font-medium cursor-pointer ${
            isAdelantado
              ? 'bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
          title={isAdelantado ? 'Revertir estado adelantado' : 'Marcar como adelantado'}
        >
          {isAdelantado ? 'Adelantado' : 'Adelantar'}
        </button>
      )}

      {/* Botón Pagar / Pagado (si aplica estado en contexto mensual) */}
      {onToggleEstado && (
        <button
          type="button"
          onClick={() => onToggleEstado(id, isPagado ? 'PENDIENTE' : 'PAGADO')}
          disabled={isLoading}
          className={`h-6.5 px-2.5 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
            isPagado
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90'
              : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
          }`}
          title={isPagado ? 'Click para marcar como pendiente' : 'Marcar como pagado'}
        >
          {isPagado && <Check className="w-3 h-3 stroke-[2.5]" />}
          <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
        </button>
      )}

      {/* Grupo Iconos: Editar y Eliminar de plantilla concurrente */}
      <div className="flex items-center gap-1 ml-1">
        <button
          type="button"
          onClick={onEditar}
          disabled={isLoading}
          className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
          title="Editar costo fijo base"
          aria-label="Editar"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onEliminar(id, concepto)}
          disabled={isLoading}
          className="p-1 rounded-lg hover:bg-pastel-rose-bg text-muted-foreground hover:text-pastel-rose-fg transition cursor-pointer"
          title="Eliminar costo fijo base"
          aria-label="Eliminar"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
