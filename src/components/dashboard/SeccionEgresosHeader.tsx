'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { ChevronDown, Plus } from 'lucide-react';

interface SeccionEgresosHeaderProps {
  seccion: {
    id: string;
    titulo: string;
    descripcion?: string;
    icono: React.ElementType;
    headerBg?: string;
    iconBg?: string;
    badgeBg?: string;
    badgeText?: string;
    badgeBorder?: string;
    filteredCount: number;
    subtotal: number;
    itemsFiltrados: any[];
  };
  estaColapsada: boolean;
  moneda: string;
  onToggleColapsar: () => void;
  onAgregarItem: () => void;
}

export function SeccionEgresosHeader({
  seccion,
  estaColapsada,
  moneda,
  onToggleColapsar,
  onAgregarItem,
}: SeccionEgresosHeaderProps) {
  const IconComponent = seccion?.icono;
  const items = seccion?.itemsFiltrados || [];
  const count = seccion?.filteredCount ?? items.length;
  const subtotal = seccion?.subtotal ?? 0;

  return (
    <div
      className="bg-surface-subtle/50 hover:bg-surface-subtle/90 border-b border-border/70 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 cursor-pointer select-none transition-colors"
      onClick={onToggleColapsar}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            seccion?.iconBg || 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border'
          }`}
        >
          {IconComponent && <IconComponent className="w-4 h-4" />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-bold text-foreground tracking-tight truncate">
              {seccion?.titulo}
            </h3>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 money-value ${
                seccion?.badgeBg || 'bg-muted/80'
              } ${seccion?.badgeText || 'text-muted-foreground'} ${
                seccion?.badgeBorder || 'border-border/70'
              }`}
            >
              {count} {count === 1 ? 'item' : 'items'}
            </span>
          </div>
          {seccion?.descripcion && (
            <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 truncate">
              {seccion.descripcion}
            </p>
          )}
        </div>
      </div>

      <div
        className="flex items-center gap-3.5 sm:gap-4 self-end sm:self-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-right">
          <span className="text-[10px] font-semibold text-muted-foreground block tracking-tight">
            Subtotal
          </span>
          <div className="money-value text-sm sm:text-base font-bold text-foreground tracking-tight">
            {formatMoney(subtotal, moneda)}
          </div>
        </div>

        <div className="h-6 w-px bg-border/70 hidden sm:block" />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAgregarItem}
            className="btn-secondary h-8 px-2.5 sm:px-3"
            title={`Agregar compromiso a ${seccion?.titulo || 'esta sección'}`}
          >
            <Plus className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Agregar</span>
          </button>

          <button
            type="button"
            onClick={onToggleColapsar}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition cursor-pointer"
            title={estaColapsada ? 'Expandir sección' : 'Colapsar sección'}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                estaColapsada ? '-rotate-90 text-muted-foreground/60' : 'text-foreground'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
