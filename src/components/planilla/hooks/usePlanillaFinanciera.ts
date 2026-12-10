'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useFinanzas } from '@/context/FinanzasContext';
import { getCurrentPeriodo } from '@/lib/utils';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaCelda,
  PlanillaColumna,
  PlanillaResponse,
} from '@/lib/finanzas/planilla-types';
import type { DetalleItemData, MonedaDetalleInfo } from '@/components/modals/ModalDetalleGasto';
import type { IngresoItem } from '@/components/dashboard/IngresoCardMobile';
import { exportPlanillaToCsv, shiftPeriodoClient } from '../helpers';

export interface ActiveCellPopover {
  celda: PlanillaCelda;
  concepto: string;
  anchorRect: { top: number; left: number; bottom: number; right: number; width: number };
}

export function usePlanillaFinanciera() {
  const { usuarioActual, openRecordModal, isRecordModalOpen, refresh: refreshContext } = useFinanzas();
  const realCurrent = getCurrentPeriodo();

  const [inicio, setInicio] = useState<string>(() => shiftPeriodoClient(realCurrent, -1));
  const [meses, setMeses] = useState<3 | 6 | 12>(3);
  const [agruparPor, setAgruparPor] = useState<AgrupacionPlanilla>('CLASIFICACION');
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoPlanilla>('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [filtroMedio, setFiltroMedio] = useState<string>('TODOS');
  const [colapsadas, setColapsadas] = useState<Record<string, boolean>>({});

  const [data, setData] = useState<PlanillaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const [activePopover, setActivePopover] = useState<ActiveCellPopover | null>(null);
  const [detalleItem, setDetalleItem] = useState<DetalleItemData | null>(null);
  const [ingresoEdit, setIngresoEdit] = useState<{ item: IngresoItem; periodo: string } | null>(null);

  const prevModalOpenRef = useRef(isRecordModalOpen);

  const fetchPlanilla = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        inicio,
        meses: String(meses),
        agruparPor,
        estado: filtroEstado,
      });
      const res = await fetch(`/api/finanzas/planilla?${qs.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'No se pudo cargar la hoja de control');
      }
      const json: PlanillaResponse = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e?.message || 'Error al cargar planilla');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [inicio, meses, agruparPor, filtroEstado]);

  useEffect(() => {
    if (usuarioActual) {
      fetchPlanilla(false);
    }
  }, [usuarioActual, fetchPlanilla]);

  // Refrescar automáticamente cuando se cierra el modal global de nuevo registro
  useEffect(() => {
    if (prevModalOpenRef.current && !isRecordModalOpen && usuarioActual) {
      fetchPlanilla(true);
    }
    prevModalOpenRef.current = isRecordModalOpen;
  }, [isRecordModalOpen, usuarioActual, fetchPlanilla]);

  const seccionesFiltradas = useMemo(() => {
    if (!data) return [];
    const q = busqueda.trim().toLowerCase();
    return data.secciones
      .map((sec) => {
        const filas = sec.filas.filter((f) => {
          if (filtroMedio !== 'TODOS' && f.medioPagoLabel !== filtroMedio) return false;
          if (q) {
            const hay =
              f.concepto.toLowerCase().includes(q) ||
              f.medioPagoLabel.toLowerCase().includes(q) ||
              (f.categoria || '').toLowerCase().includes(q) ||
              (f.tag || '').toLowerCase().includes(q);
            if (!hay) return false;
          }
          return true;
        });

        const subtotalesPorColumna: Record<string, number> = {};
        for (const col of data.columnas) {
          let sum = 0;
          for (const f of filas) {
            if (f.celdas[col.id]) sum += f.celdas[col.id].monto;
          }
          subtotalesPorColumna[col.id] = Number(sum.toFixed(2));
        }

        const deudaRestanteTotal = Number(
          filas.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0).toFixed(2)
        );

        return { ...sec, filas, subtotalesPorColumna, deudaRestanteTotal };
      })
      .filter((sec) => sec.filas.length > 0);
  }, [data, busqueda, filtroMedio]);

  const hayFiltrosActivos =
    filtroEstado !== 'TODOS' || filtroMedio !== 'TODOS' || busqueda.trim().length > 0;

  const limpiarFiltros = useCallback(() => {
    setFiltroEstado('TODOS');
    setFiltroMedio('TODOS');
    setBusqueda('');
  }, []);

  const totalesFiltradosPorColumna = useMemo(() => {
    const map: Record<string, number> = {};
    if (!data) return map;
    for (const col of data.columnas) {
      let sum = 0;
      for (const sec of seccionesFiltradas) {
        sum += sec.subtotalesPorColumna[col.id] || 0;
      }
      map[col.id] = Number(sum.toFixed(2));
    }
    return map;
  }, [data, seccionesFiltradas]);

  const totalDeudaFiltrada = useMemo(() => {
    return Number(
      seccionesFiltradas.reduce((acc, s) => acc + (s.deudaRestanteTotal || 0), 0).toFixed(2)
    );
  }, [seccionesFiltradas]);

  const navegarVentana = useCallback((delta: number) => {
    setActivePopover(null);
    setInicio((prev) => shiftPeriodoClient(prev, delta));
  }, []);

  const irAHoy = useCallback(() => {
    setActivePopover(null);
    setInicio(shiftPeriodoClient(getCurrentPeriodo(), -1));
  }, []);

  const toggleSeccion = useCallback((id: string) => {
    setColapsadas((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const estanTodasColapsadas = useMemo(() => {
    if (seccionesFiltradas.length === 0) return false;
    return seccionesFiltradas.every((s) => Boolean(colapsadas[s.id]));
  }, [seccionesFiltradas, colapsadas]);

  const toggleColapsarTodas = useCallback(() => {
    setColapsadas((prev) => {
      const todas = seccionesFiltradas.every((s) => Boolean(prev[s.id]));
      const next: Record<string, boolean> = {};
      for (const s of seccionesFiltradas) {
        next[s.id] = !todas;
      }
      return next;
    });
  }, [seccionesFiltradas]);

  // Mutaciones inline de celda
  const actualizarCeldaEstado = useCallback(async (celda: PlanillaCelda, nuevoEstado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO') => {
    setMutating(true);
    try {
      let res: Response;
      if (celda.tipo === 'FIJO') {
        res = await fetch('/api/fijos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ costoFijoId: celda.dbId, periodo: celda.periodo, estado: nuevoEstado }),
        });
      } else if (celda.tipo === 'PRESTAMO') {
        res = await fetch('/api/prestamos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cuotaId: celda.dbId, estado: nuevoEstado }),
        });
      } else {
        res = await fetch('/api/gastos', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: celda.dbId, estado: nuevoEstado }),
        });
      }
      if (!res.ok) throw new Error('Error al actualizar estado');
      toast.success(`Marcado como ${nuevoEstado.toLowerCase()}`);
      setActivePopover(null);
      await fetchPlanilla(true);
      refreshContext();
    } catch (e: any) {
      toast.error(e?.message || 'Error al actualizar estado');
    } finally {
      setMutating(false);
    }
  }, [fetchPlanilla, refreshContext]);

  const togglePagoRapido = useCallback(async (celda: PlanillaCelda) => {
    const siguienteEstado: 'PENDIENTE' | 'PAGADO' =
      celda.estado === 'PAGADO' ? 'PENDIENTE' : 'PAGADO';
    await actualizarCeldaEstado(celda, siguienteEstado);
  }, [actualizarCeldaEstado]);

  const actualizarCeldaMonto = useCallback(async (
    celda: PlanillaCelda,
    nuevoMontoPEN: number,
    monedaInfo?: MonedaDetalleInfo
  ) => {
    setMutating(true);
    try {
      let res: Response;
      const payloadMoneda = monedaInfo
        ? {
            monedaOriginal: monedaInfo.monedaOriginal,
            montoOriginal: monedaInfo.montoOriginal ?? null,
            tipoCambio: monedaInfo.tipoCambio,
          }
        : {};

      if (celda.tipo === 'FIJO') {
        res = await fetch('/api/fijos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            costoFijoId: celda.dbId,
            periodo: celda.periodo,
            monto: nuevoMontoPEN,
            ...payloadMoneda,
          }),
        });
      } else if (celda.tipo === 'PRESTAMO') {
        res = await fetch('/api/prestamos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cuotaId: celda.dbId,
            monto: nuevoMontoPEN,
            ...payloadMoneda,
          }),
        });
      } else {
        res = await fetch('/api/gastos', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: celda.dbId,
            monto: nuevoMontoPEN,
            ...payloadMoneda,
          }),
        });
      }
      if (!res.ok) throw new Error('Error al guardar monto');
      toast.success('Monto actualizado');
      setActivePopover(null);
      await fetchPlanilla(true);
      refreshContext();
    } catch (e: any) {
      toast.error(e?.message || 'Error al guardar monto');
    } finally {
      setMutating(false);
    }
  }, [fetchPlanilla, refreshContext]);

  const reasignarCeldaIngreso = useCallback(async (celda: PlanillaCelda, nuevoIngresoId: string | null) => {
    setMutating(true);
    try {
      const res = await fetch('/api/finanzas/asignar-ingreso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: celda.itemId,
          tipo: celda.tipo,
          ingresoId: nuevoIngresoId,
          periodo: celda.periodo,
        }),
      });
      if (!res.ok) throw new Error('Error al mover de columna');
      toast.success('Compromiso movido de columna');
      setActivePopover(null);
      await fetchPlanilla(true);
      refreshContext();
    } catch (e: any) {
      toast.error(e?.message || 'Error al reasignar columna');
    } finally {
      setMutating(false);
    }
  }, [fetchPlanilla, refreshContext]);

  const handleEditarColumnaIngreso = useCallback((col: PlanillaColumna) => {
    if (col.esVirtual || !col.ingresoId) {
      openRecordModal('INGRESO', {
        concepto: 'Sueldo Mensual',
        monto: col.ingresoMonto || data?.sueldoBaseMensual || '',
        periodo: col.periodo,
        tipoIngreso: col.tipoIngreso,
        fechaEsperada: col.fechaEsperada,
      });
      return;
    }
    setIngresoEdit({
      periodo: col.periodo,
      item: {
        id: col.ingresoId,
        concepto: col.conceptoIngreso,
        monto: col.ingresoMonto,
        tipo: col.tipoIngreso,
        fechaEsperada: col.fechaEsperada,
        recibido: col.recibido,
      },
    });
  }, [openRecordModal, data?.sueldoBaseMensual]);

  const handleEliminarIngreso = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ingresos?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar ingreso');
      toast.success('Ingreso eliminado');
      setIngresoEdit(null);
      await fetchPlanilla(true);
      refreshContext();
    } catch (e: any) {
      toast.error(e?.message || 'Error al eliminar ingreso');
    }
  }, [fetchPlanilla, refreshContext]);

  // Handlers del ModalDetalleGasto completo
  const handleCambiarEstadoModal = useCallback(async (item: DetalleItemData, nuevoEstado: string) => {
    const periodo = item.periodoPago || realCurrent;
    if (item.tipo === 'FIJO') {
      await fetch('/api/fijos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costoFijoId: item.dbId, periodo, estado: nuevoEstado }),
      });
    } else if (item.tipo === 'PRESTAMO') {
      await fetch('/api/prestamos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cuotaId: item.dbId, estado: nuevoEstado }),
      });
    } else {
      await fetch('/api/gastos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.dbId, estado: nuevoEstado }),
      });
    }
    toast.success(`Estado actualizado a ${nuevoEstado}`);
    await fetchPlanilla(true);
    refreshContext();
  }, [fetchPlanilla, refreshContext, realCurrent]);

  const handleGuardarMontoModal = useCallback(async (item: DetalleItemData, nuevoMonto: number, monedaInfo?: MonedaDetalleInfo) => {
    const periodo = item.periodoPago || realCurrent;
    const extra = monedaInfo
      ? { monedaOriginal: monedaInfo.monedaOriginal, montoOriginal: monedaInfo.montoOriginal ?? null, tipoCambio: monedaInfo.tipoCambio }
      : {};
    if (item.tipo === 'FIJO') {
      await fetch('/api/fijos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costoFijoId: item.dbId, periodo, monto: nuevoMonto, ...extra }),
      });
    } else if (item.tipo === 'PRESTAMO') {
      await fetch('/api/prestamos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cuotaId: item.dbId, monto: nuevoMonto, ...extra }),
      });
    } else {
      await fetch('/api/gastos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.dbId, monto: nuevoMonto, ...extra }),
      });
    }
    toast.success('Monto guardado');
    await fetchPlanilla(true);
    refreshContext();
  }, [fetchPlanilla, refreshContext, realCurrent]);

  const handleEliminarModal = useCallback(async (item: DetalleItemData) => {
    const periodo = item.periodoPago || realCurrent;
    if (item.tipo === 'FIJO') {
      await fetch('/api/fijos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costoFijoId: item.dbId, periodo, excluido: true }),
      });
    } else if (item.tipo === 'PRESTAMO') {
      await fetch(`/api/prestamos?id=${item.prestamoId || item.dbId}`, { method: 'DELETE' });
    } else {
      await fetch(`/api/gastos?id=${item.dbId}`, { method: 'DELETE' });
    }
    toast.success('Registro eliminado');
    setDetalleItem(null);
    await fetchPlanilla(true);
    refreshContext();
  }, [fetchPlanilla, refreshContext, realCurrent]);

  const handleGuardarConceptoModal = useCallback(async (item: DetalleItemData, nuevoConcepto: string) => {
    const periodo = item.periodoPago || realCurrent;
    if (item.tipo === 'FIJO') {
      await fetch('/api/fijos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costoFijoId: item.dbId, periodo, concepto: nuevoConcepto }),
      });
    } else if (item.tipo === 'PRESTAMO') {
      await fetch('/api/prestamos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.prestamoId, concepto: nuevoConcepto }),
      });
    } else {
      await fetch('/api/gastos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.dbId, concepto: nuevoConcepto }),
      });
    }
    toast.success('Concepto actualizado');
    await fetchPlanilla(true);
    refreshContext();
  }, [fetchPlanilla, refreshContext, realCurrent]);

  const handleGuardarNotasModal = useCallback(async (item: DetalleItemData, notas: string) => {
    const periodo = item.periodoPago || realCurrent;
    if (item.tipo === 'FIJO') {
      await fetch('/api/fijos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costoFijoId: item.dbId, periodo, notas }),
      });
    } else {
      await fetch('/api/gastos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.dbId, notas }),
      });
    }
    toast.success('Notas guardadas');
    await fetchPlanilla(true);
  }, [fetchPlanilla, realCurrent]);

  const handleCambiarIngresoModal = useCallback(async (item: DetalleItemData, ingresoId: string | null) => {
    await fetch('/api/finanzas/asignar-ingreso', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, tipo: item.tipo, ingresoId, periodo: item.periodoPago || realCurrent }),
    });
    toast.success('Fuente de ingreso actualizada');
    await fetchPlanilla(true);
    refreshContext();
  }, [fetchPlanilla, refreshContext, realCurrent]);

  const handleExportCsv = useCallback(() => {
    if (!data) return;
    exportPlanillaToCsv({
      columnas: data.columnas,
      secciones: seccionesFiltradas,
      inicio: data.inicio,
      meses: data.meses,
    });
    toast.success('Planilla exportada a CSV');
  }, [data, seccionesFiltradas]);

  return {
    usuarioActual,
    data,
    loading,
    error,
    mutating,
    inicio,
    meses,
    setMeses,
    agruparPor,
    setAgruparPor,
    filtroEstado,
    setFiltroEstado,
    busqueda,
    setBusqueda,
    filtroMedio,
    setFiltroMedio,
    colapsadas,
    toggleSeccion,
    estanTodasColapsadas,
    toggleColapsarTodas,
    seccionesFiltradas,
    hayFiltrosActivos,
    limpiarFiltros,
    totalesFiltradosPorColumna,
    totalDeudaFiltrada,
    navegarVentana,
    irAHoy,
    fetchPlanilla,
    openRecordModal,
    activePopover,
    setActivePopover,
    actualizarCeldaEstado,
    togglePagoRapido,
    actualizarCeldaMonto,
    reasignarCeldaIngreso,
    detalleItem,
    setDetalleItem,
    ingresoEdit,
    setIngresoEdit,
    handleEditarColumnaIngreso,
    handleEliminarIngreso,
    handleCambiarEstadoModal,
    handleGuardarMontoModal,
    handleEliminarModal,
    handleGuardarConceptoModal,
    handleGuardarNotasModal,
    handleCambiarIngresoModal,
    handleExportCsv,
  };
}
