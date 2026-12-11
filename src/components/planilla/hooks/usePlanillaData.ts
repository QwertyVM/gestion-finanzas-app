'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFinanzas } from '@/context/FinanzasContext';
import { getCurrentPeriodo } from '@/lib/utils';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaResponse,
} from '@/lib/finanzas/planilla-types';
import { shiftPeriodoClient } from '../helpers';

export function usePlanillaData() {
  const { usuarioActual, openRecordModal, isRecordModalOpen } = useFinanzas();
  const realCurrent = getCurrentPeriodo();

  const [inicio, setInicio] = useState<string>(() => shiftPeriodoClient(realCurrent, -1));
  const [meses, setMeses] = useState<3 | 6 | 12>(3);
  const [agruparPor, setAgruparPor] = useState<AgrupacionPlanilla>('CLASIFICACION');
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoPlanilla>('TODOS');
  const [filtroMedio, setFiltroMedio] = useState<string>('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [busquedaDebounced, setBusquedaDebounced] = useState('');
  const [colapsadas, setColapsadas] = useState<Record<string, boolean>>({});

  const [data, setData] = useState<PlanillaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const prevModalOpenRef = useRef(isRecordModalOpen);
  const abortRef = useRef<AbortController | null>(null);
  const hasDataRef = useRef(false);

  // Debounce de búsqueda para consultar al backend sin saturar peticiones
  useEffect(() => {
    const t = setTimeout(() => setBusquedaDebounced(busqueda.trim()), 260);
    return () => clearTimeout(t);
  }, [busqueda]);

  const fetchPlanilla = useCallback(
    async (silent = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent && !hasDataRef.current) setLoading(true);
      setError(null);

      try {
        const qs = new URLSearchParams({
          inicio,
          meses: String(meses),
          agruparPor,
          estado: filtroEstado,
          medio: filtroMedio,
        });
        if (busquedaDebounced) qs.set('q', busquedaDebounced);

        const res = await fetch(`/api/finanzas/planilla?${qs.toString()}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'No se pudo cargar la hoja de control');
        }
        const json: PlanillaResponse = await res.json();
        hasDataRef.current = true;
        setData(json);
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        setError(e?.message || 'Error al cargar planilla');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [inicio, meses, agruparPor, filtroEstado, filtroMedio, busquedaDebounced]
  );

  useEffect(() => {
    if (usuarioActual) {
      fetchPlanilla(false);
    }
    return () => abortRef.current?.abort();
  }, [usuarioActual, fetchPlanilla]);

  // Refrescar automáticamente al cerrar el modal global de nuevo registro
  useEffect(() => {
    if (prevModalOpenRef.current && !isRecordModalOpen && usuarioActual) {
      fetchPlanilla(true);
    }
    prevModalOpenRef.current = isRecordModalOpen;
  }, [isRecordModalOpen, usuarioActual, fetchPlanilla]);

  const secciones = data?.secciones ?? [];

  const limpiarFiltros = useCallback(() => {
    setFiltroEstado('TODOS');
    setFiltroMedio('TODOS');
    setBusqueda('');
    setBusquedaDebounced('');
  }, []);

  const navegarVentana = useCallback((delta: number) => {
    setInicio((prev) => shiftPeriodoClient(prev, delta));
  }, []);

  const irAHoy = useCallback(() => {
    setInicio(shiftPeriodoClient(getCurrentPeriodo(), -1));
  }, []);

  const toggleSeccion = useCallback((id: string) => {
    setColapsadas((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const estanTodasColapsadas = useMemo(() => {
    if (secciones.length === 0) return false;
    return secciones.every((s) => Boolean(colapsadas[s.id]));
  }, [secciones, colapsadas]);

  const toggleColapsarTodas = useCallback(() => {
    setColapsadas((prev) => {
      const todas = secciones.every((s) => Boolean(prev[s.id]));
      const next: Record<string, boolean> = {};
      for (const s of secciones) {
        next[s.id] = !todas;
      }
      return next;
    });
  }, [secciones]);

  return {
    usuarioActual,
    realCurrent,
    openRecordModal,
    data,
    setData,
    loading,
    error,
    inicio,
    meses,
    setMeses,
    agruparPor,
    setAgruparPor,
    filtroEstado,
    setFiltroEstado,
    filtroMedio,
    setFiltroMedio,
    busqueda,
    setBusqueda,
    colapsadas,
    toggleSeccion,
    estanTodasColapsadas,
    toggleColapsarTodas,
    limpiarFiltros,
    navegarVentana,
    irAHoy,
    fetchPlanilla,
  };
}
