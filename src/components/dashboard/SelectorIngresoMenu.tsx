'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { Check, Wallet, Gift } from 'lucide-react';

export interface SelectorIngresoOption {
  id: string;
  concepto: string;
  tipo: string;
  monto: number;
}

interface SelectorIngresoMenuProps {
  menuRef: React.RefObject<HTMLDivElement | null>;
  menuStyle: React.CSSProperties;
  ingresoId?: string | null;
  sueldoBaseId?: string;
  ingresos: SelectorIngresoOption[];
  onSelect: (nuevoId: string | null, e: React.MouseEvent) => void;
}

export function SelectorIngresoMenu({
  menuRef,
  menuStyle,
  ingresoId,
  sueldoBaseId,
  ingresos,
  onSelect,
}: SelectorIngresoMenuProps) {
  if (typeof document === 'undefined') return null;

  const esSueldoSeleccionado = !ingresoId || ingresoId === sueldoBaseId;

  return createPortal(
    <div
      ref={menuRef}
      style={menuStyle}
      className="rounded-xl bg-popover text-popover-foreground border border-border shadow-xl p-1 text-xs max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="text-[10px] font-semibold text-muted-foreground px-2 py-1 uppercase tracking-wider">
        Descontar de:
      </div>

      <button
        type="button"
        onClick={(e) => onSelect(null, e)}
        className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition cursor-pointer ${
          esSueldoSeleccionado
            ? 'bg-primary-soft text-primary-soft-foreground font-semibold'
            : 'hover:bg-muted/70 text-muted-foreground hover:text-foreground'
        }`}
      >
        <span className="flex items-center gap-1.5 truncate">
          <Wallet className="w-3 h-3 text-primary shrink-0" />
          <span>Sueldo (Por defecto)</span>
        </span>
        {esSueldoSeleccionado && <Check className="w-3 h-3 text-primary shrink-0" />}
      </button>

      {ingresos
        .filter((i) => i.id !== sueldoBaseId)
        .map((ing) => {
          const isSelected = ingresoId === ing.id;
          const isGratiItem = ing.tipo === 'GRATIFICACION';
          return (
            <button
              key={ing.id}
              type="button"
              onClick={(e) => onSelect(ing.id, e)}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition cursor-pointer ${
                isSelected
                  ? 'bg-primary-soft text-primary-soft-foreground font-semibold'
                  : 'hover:bg-muted/70 text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                {isGratiItem ? (
                  <Gift className="w-3 h-3 text-pastel-amber-fg shrink-0" />
                ) : (
                  <Wallet className="w-3 h-3 text-primary shrink-0" />
                )}
                <span className="truncate">{ing.concepto}</span>
              </span>
              {isSelected && <Check className="w-3 h-3 text-primary shrink-0" />}
            </button>
          );
        })}
    </div>,
    document.body
  );
}
