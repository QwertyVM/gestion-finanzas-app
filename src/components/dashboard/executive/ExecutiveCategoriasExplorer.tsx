'use client';

import React from 'react';
import { Search, Tag } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import type { CategoriaAnalisisItem } from '@/lib/finanzas-service';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { ExecutiveIconHelper } from './ExecutiveIconHelper';

interface ExecutiveCategoriasExplorerProps {
  categorias: CategoriaAnalisisItem[];
  busqueda: string;
  onSearchChange: (value: string) => void;
  selectedCategoriaId: string | null;
  onSelectCategoria: (id: string | null) => void;
  moneda: string;
}

export function ExecutiveCategoriasExplorer({
  categorias,
  busqueda,
  onSearchChange,
  selectedCategoriaId,
  onSelectCategoria,
  moneda,
}: ExecutiveCategoriasExplorerProps) {
  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Explorador de Categorías
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Haz clic en cualquier categoría para auditar sus transacciones, composición fija vs variable y estado.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar categoría..."
            value={busqueda}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-input bg-background text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {categorias.length === 0 ? (
        <EmptyState
          icon={<Tag className="w-5 h-5" />}
          tone="indigo"
          title="Sin categorías coincidentes"
          description={
            busqueda.trim()
              ? `No se encontraron categorías para "${busqueda}".`
              : 'Aún no hay categorías con egresos registrados en este periodo.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {categorias.map((c) => {
            const esSeleccionada = c.id === selectedCategoriaId;
            const esGastoCero = c.totalMonto === 0;
            return (
              <div
                key={c.id}
                onClick={() => onSelectCategoria(esSeleccionada ? null : c.id)}
                className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  esSeleccionada
                    ? 'border-primary ring-2 ring-primary/25 bg-primary-soft/45'
                    : esGastoCero
                      ? 'border-border/50 bg-surface-subtle/60 opacity-65 hover:opacity-100 hover:border-border'
                      : 'border-border/80 bg-card hover:border-border hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="p-1.5 rounded-xl bg-surface-subtle border border-border/70 shrink-0"
                        style={{ color: c.color || 'var(--primary)' }}
                      >
                        <ExecutiveIconHelper name={c.icono} className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-semibold text-xs text-foreground truncate">
                        {c.nombre}
                      </span>
                    </div>
                    <StatusBadge tone="neutral" size="xs" className="money-value shrink-0">
                      {c.porcentaje}%
                    </StatusBadge>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between">
                    <div className="text-lg font-bold money-value text-foreground">
                      {formatMoney(c.totalMonto, moneda)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {c.conteoItems} {c.conteoItems === 1 ? 'item' : 'items'}
                    </div>
                  </div>

                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{c.porcentajePagado}% pagado</span>
                      <span className="money-value">{formatMoney(c.desgloseEstado.pendiente, moneda)} pendiente</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pastel-mint-fg rounded-full transition-all"
                        style={{ width: `${c.porcentajePagado}%` }}
                      />
                    </div>
                  </div>

                  {c.minitags && c.minitags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap pt-2">
                      {c.minitags.slice(0, 3).map((m) => (
                        <span
                          key={m.tag}
                          className="text-[10px] px-1.5 py-0.5 rounded-md bg-surface-subtle text-muted-foreground border border-border/60 font-medium"
                        >
                          #{m.tag}
                        </span>
                      ))}
                      {c.minitags.length > 3 && (
                        <span className="text-[10px] text-muted-foreground/70">
                          +{c.minitags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-border/50 flex flex-wrap items-center gap-1.5">
                  {c.desgloseClasificacion.fijo > 0 && (
                    <StatusBadge tone="sky" size="xs" dot className="money-value">
                      Fijo: {formatMoney(c.desgloseClasificacion.fijo, moneda)}
                    </StatusBadge>
                  )}
                  {c.desgloseClasificacion.cuotas > 0 && (
                    <StatusBadge tone="indigo" size="xs" dot className="money-value">
                      Cuotas: {formatMoney(c.desgloseClasificacion.cuotas, moneda)}
                    </StatusBadge>
                  )}
                  {c.desgloseClasificacion.prestamos > 0 && (
                    <StatusBadge tone="lavender" size="xs" dot className="money-value">
                      Préstamo: {formatMoney(c.desgloseClasificacion.prestamos, moneda)}
                    </StatusBadge>
                  )}
                  {c.desgloseClasificacion.variables > 0 && (
                    <StatusBadge tone="mint" size="xs" dot className="money-value">
                      Var: {formatMoney(c.desgloseClasificacion.variables, moneda)}
                    </StatusBadge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SurfaceCard>
  );
}
