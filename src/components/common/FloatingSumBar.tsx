'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { CheckCircle2, FastForward, Clock, Trash2, X } from 'lucide-react';
import { FloatingCategoryMenu } from './FloatingCategoryMenu';
import { FloatingIncomeMenu } from './FloatingIncomeMenu';
import { useFloatingSumActions } from './hooks/useFloatingSumActions';

export function FloatingSumBar() {
  const {
    barRef,
    selectedGastoIds,
    sumaSeleccionada,
    moneda,
    ingresos,
    loading,
    loadingCategorias,
    categorias,
    menuCatOpen,
    menuIngresoOpen,
    confirmDelete,
    clearSelection,
    toggleMenuCategorias,
    toggleMenuIngreso,
    openConfirmDelete,
    cancelConfirmDelete,
    executeMasivoAction,
    handleAsignarIngresoMasivo,
  } = useFloatingSumActions();

  if (selectedGastoIds.length === 0) return null;

  const count = selectedGastoIds.length;
  const focusRing =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover';

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Acciones masivas sobre elementos seleccionados"
      className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[96vw] bg-popover/95 text-popover-foreground backdrop-blur-md border border-border/90 shadow-xl rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex items-center gap-2 sm:gap-3.5 transition-all animate-in fade-in slide-in-from-bottom-3"
    >
      {/* Sumatoria financiera con jerarquía tabular */}
      <div className="flex items-center gap-2 text-xs whitespace-nowrap">
        <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary-soft-foreground text-[11px] font-semibold tabular-nums">
          {count} {count === 1 ? 'ítem' : 'ítems'}
        </span>
        <span className="font-bold text-foreground money-value text-xs sm:text-sm">
          {formatMoney(sumaSeleccionada, moneda)}
        </span>
      </div>

      <div className="h-4 w-px bg-border/80 shrink-0" aria-hidden="true" />

      {/* Acciones por lote */}
      <div className="flex items-center gap-1 sm:gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() =>
            executeMasivoAction(
              { action: 'cambiar_estado', estado: 'PAGADO' },
              `${count} marcados como pagado`
            )
          }
          disabled={loading}
          className={`px-2 sm:px-2.5 py-1.5 bg-pastel-mint-bg hover:opacity-90 text-pastel-mint-fg border border-pastel-mint-border rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition disabled:opacity-50 cursor-pointer ${focusRing}`}
          title="Marcar como pagado"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden min-[420px]:inline">Pagado</span>
        </button>

        <button
          type="button"
          onClick={() =>
            executeMasivoAction(
              { action: 'cambiar_estado', estado: 'ADELANTADO' },
              `${count} marcados como adelantado`
            )
          }
          disabled={loading}
          className={`px-2 sm:px-2.5 py-1.5 bg-pastel-lavender-bg hover:opacity-90 text-pastel-lavender-fg border border-pastel-lavender-border rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition disabled:opacity-50 cursor-pointer ${focusRing}`}
          title="Marcar como adelantado"
        >
          <FastForward className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden min-[420px]:inline">Adelantado</span>
        </button>

        <button
          type="button"
          onClick={() =>
            executeMasivoAction(
              { action: 'cambiar_estado', estado: 'PENDIENTE' },
              `${count} marcados como pendiente`
            )
          }
          disabled={loading}
          className={`px-2 sm:px-2.5 py-1.5 bg-pastel-amber-bg hover:opacity-90 text-pastel-amber-fg border border-pastel-amber-border rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition disabled:opacity-50 cursor-pointer ${focusRing}`}
          title="Marcar como pendiente"
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden min-[420px]:inline">Pendiente</span>
        </button>

        <FloatingCategoryMenu
          categorias={categorias}
          open={menuCatOpen}
          loading={loading}
          loadingOptions={loadingCategorias}
          onToggleOpen={toggleMenuCategorias}
          onSelectCategory={(catId) =>
            executeMasivoAction(
              { action: 'cambiar_categoria', categoriaId: catId },
              `Categoría aplicada a ${count} ítem(s)`
            )
          }
        />

        <FloatingIncomeMenu
          ingresos={ingresos}
          open={menuIngresoOpen}
          loading={loading}
          onToggleOpen={toggleMenuIngreso}
          onSelectIncome={handleAsignarIngresoMasivo}
        />

        {confirmDelete ? (
          <div className="flex items-center gap-1.5 bg-pastel-rose-bg border border-pastel-rose-border px-2 py-1 rounded-xl text-xs animate-in fade-in">
            <span className="text-[11px] text-pastel-rose-fg font-semibold tabular-nums">
              ¿Eliminar {count}?
            </span>
            <button
              type="button"
              onClick={() =>
                executeMasivoAction({ action: 'eliminar' }, `${count} gastos eliminados`)
              }
              disabled={loading}
              className={`px-2 py-0.5 bg-destructive text-destructive-foreground rounded-lg text-[10px] font-bold transition hover:opacity-90 cursor-pointer ${focusRing}`}
            >
              Sí
            </button>
            <button
              type="button"
              onClick={cancelConfirmDelete}
              className={`px-1.5 py-0.5 bg-card hover:bg-muted text-foreground border border-border/70 rounded-lg text-[10px] font-medium transition cursor-pointer ${focusRing}`}
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openConfirmDelete}
            disabled={loading}
            className={`p-1.5 hover:bg-pastel-rose-bg text-muted-foreground hover:text-pastel-rose-fg rounded-xl text-xs transition disabled:opacity-50 cursor-pointer ${focusRing}`}
            title="Eliminar seleccionados"
            aria-label="Eliminar seleccionados"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={clearSelection}
          className={`p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl text-xs transition cursor-pointer ${focusRing}`}
          title="Cerrar selección"
          aria-label="Cerrar selección"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
