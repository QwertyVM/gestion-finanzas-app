'use client';

import React from 'react';
import type { Subcategoria503020Item } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { X, Tag, Layers, Sparkles, ArrowRight } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface Regla503020DesgloseSubcategoriasProps {
  titulo: string;
  subcategorias?: Subcategoria503020Item[];
  montoTotal: number;
  moneda: string;
  colorKey: 'sky' | 'teal' | 'purple';
  onCerrar: () => void;
  onAsignarSuperavit?: (monto: number) => void;
}

export function Regla503020DesgloseSubcategorias({
  titulo,
  subcategorias = [],
  moneda,
  colorKey,
  onCerrar,
  onAsignarSuperavit,
}: Regla503020DesgloseSubcategoriasProps) {
  const colorStyles = {
    sky: {
      container: 'border-pastel-sky-border bg-pastel-sky-bg/40',
      accent: 'text-pastel-sky-fg',
    },
    teal: {
      container: 'border-pastel-mint-border bg-pastel-mint-bg/40',
      accent: 'text-pastel-mint-fg',
    },
    purple: {
      container: 'border-pastel-lavender-border bg-pastel-lavender-bg/40',
      accent: 'text-pastel-lavender-fg',
    },
  }[colorKey];

  const itemSuperavit = subcategorias.find((s) => s.esSuperavit || s.tag.toLowerCase().includes('superávit'));
  const otrasSubcategorias = subcategorias.filter((s) => !s.esSuperavit && !s.tag.toLowerCase().includes('superávit'));

  return (
    <SurfaceCard padding="sm" className={`${colorStyles.container} space-y-3 animate-in fade-in duration-200`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className={`w-3.5 h-3.5 ${colorStyles.accent}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${colorStyles.accent}`}>
            {titulo}
          </h3>
          <span className="text-[10px] money-value text-muted-foreground">
            ({subcategorias.length} {subcategorias.length === 1 ? 'subcategoría' : 'subcategorías'})
          </span>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer"
          title="Cerrar desglose"
          aria-label="Cerrar desglose"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Banner Especial de Superávit no asignado */}
      {itemSuperavit && (
        <div className="p-3 rounded-xl border border-pastel-amber-border bg-pastel-amber-bg/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-pastel-amber-bg text-pastel-amber-fg border border-pastel-amber-border flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-foreground">
                  Superávit / Disponible Neto
                </span>
                <StatusBadge tone="amber" size="xs">
                  {itemSuperavit.porcentaje}% del bloque · Liquidez Libre
                </StatusBadge>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Capital no gastado. Asígnalo a tu Fondo de Emergencia, Inversiones o Prepagar Deuda para evitar fugas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
            <span className="money-value font-bold text-sm text-foreground">
              {formatMoney(itemSuperavit.monto, moneda)}
            </span>
            {onAsignarSuperavit && (
              <button
                type="button"
                onClick={() => onAsignarSuperavit(itemSuperavit.monto)}
                className="btn-primary px-2.5 py-1.5"
                title="Crear registro de ahorro o inversión con este monto"
              >
                <span>Asignar a Meta</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Otras Subcategorías estructuradas */}
      {otrasSubcategorias.length === 0 && !itemSuperavit ? (
        <p className="text-xs text-muted-foreground italic py-1">
          No hay subcategorías registradas en este bloque.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {otrasSubcategorias.map((sub) => (
            <div
              key={sub.tag}
              className="p-2.5 rounded-xl bg-card/90 border border-border/70 flex items-center justify-between gap-2 shadow-2xs"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Tag className="w-3 h-3 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-foreground truncate block">
                    #{sub.tag}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {sub.conteo} {sub.conteo === 1 ? 'ítem' : 'ítems'} · {sub.porcentaje}%
                  </span>
                </div>
              </div>
              <span className="money-value font-bold text-xs text-foreground shrink-0">
                {formatMoney(sub.monto, moneda)}
              </span>
            </div>
          ))}
        </div>
      )}
    </SurfaceCard>
  );
}
