'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { useFinanzas } from '@/context/FinanzasContext';

export interface FloatingCategoryOption {
  id: string;
  nombre: string;
}

type MasivoPayload =
  | { action: 'cambiar_estado'; estado: 'PAGADO' | 'ADELANTADO' | 'PENDIENTE' }
  | { action: 'cambiar_categoria'; categoriaId: string }
  | { action: 'eliminar' };

export function useFloatingSumActions() {
  const { selectedGastoIds, sumaSeleccionada, clearSelection, refresh, resumen } = useFinanzas();
  const [loading, setLoading] = useState(false);
  const [menuCatOpen, setMenuCatOpen] = useState(false);
  const [menuIngresoOpen, setMenuIngresoOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [categorias, setCategorias] = useState<FloatingCategoryOption[]>([]);
  const [loadingCategorias, setLoadingCategorias] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  const closeAllPopovers = useCallback(() => {
    setMenuCatOpen(false);
    setMenuIngresoOpen(false);
    setConfirmDelete(false);
  }, []);

  useEffect(() => {
    closeAllPopovers();
  }, [selectedGastoIds.length, closeAllPopovers]);

  useEffect(() => {
    if (!menuCatOpen && !menuIngresoOpen && !confirmDelete) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(event.target as Node)) {
        closeAllPopovers();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAllPopovers();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuCatOpen, menuIngresoOpen, confirmDelete, closeAllPopovers]);

  const toggleMenuCategorias = useCallback(async () => {
    const nextOpen = !menuCatOpen;
    setMenuIngresoOpen(false);
    setConfirmDelete(false);
    setMenuCatOpen(nextOpen);

    if (nextOpen && categorias.length === 0 && !loadingCategorias) {
      try {
        setLoadingCategorias(true);
        const res = await fetch('/api/categorias');
        if (res.ok) {
          const data: unknown = await res.json();
          if (Array.isArray(data)) {
            setCategorias(
              data.filter(
                (item): item is FloatingCategoryOption =>
                  typeof item === 'object' &&
                  item !== null &&
                  typeof (item as FloatingCategoryOption).id === 'string' &&
                  typeof (item as FloatingCategoryOption).nombre === 'string'
              )
            );
          }
        }
      } catch {
        toast.error('No se pudieron cargar las categorías');
      } finally {
        setLoadingCategorias(false);
      }
    }
  }, [menuCatOpen, categorias.length, loadingCategorias]);

  const toggleMenuIngreso = useCallback(() => {
    setMenuCatOpen(false);
    setConfirmDelete(false);
    setMenuIngresoOpen((prev) => !prev);
  }, []);

  const openConfirmDelete = useCallback(() => {
    setMenuCatOpen(false);
    setMenuIngresoOpen(false);
    setConfirmDelete(true);
  }, []);

  const executeMasivoAction = useCallback(
    async (payload: MasivoPayload, successMsg: string) => {
      try {
        setLoading(true);
        const res = await fetch('/api/gastos/masivo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedGastoIds, ...payload }),
        });
        if (!res.ok) throw new Error('Error en la operación');
        toast.success(successMsg);
        closeAllPopovers();
        clearSelection();
        await refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error en la operación');
      } finally {
        setLoading(false);
      }
    },
    [selectedGastoIds, closeAllPopovers, clearSelection, refresh]
  );

  const handleAsignarIngresoMasivo = useCallback(
    async (ingresoId: string | null) => {
      try {
        setLoading(true);
        const egresos = resumen?.egresosConsolidados ?? [];
        const itemsPayload = selectedGastoIds.map((id) => {
          const itemObj = egresos.find((e) => e.id === id);
          return {
            id: itemObj?.dbId || id,
            tipo: itemObj?.tipo || 'DIRECTO',
          };
        });

        const res = await fetch('/api/finanzas/asignar-ingreso', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: itemsPayload,
            ingresoId: ingresoId || null,
            periodo: resumen?.periodo,
          }),
        });

        if (!res.ok) throw new Error('Error al asignar ingreso');
        toast.success(ingresoId ? 'Gastos asignados a la fuente' : 'Gastos asignados a Sueldo');
        closeAllPopovers();
        clearSelection();
        await refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error en la operación');
      } finally {
        setLoading(false);
      }
    },
    [resumen, selectedGastoIds, closeAllPopovers, clearSelection, refresh]
  );

  return {
    barRef,
    selectedGastoIds,
    sumaSeleccionada,
    moneda: resumen?.config?.monedaSimbolo || 'S/',
    ingresos: resumen?.ingresos || [],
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
    cancelConfirmDelete: () => setConfirmDelete(false),
    executeMasivoAction,
    handleAsignarIngresoMasivo,
  };
}
