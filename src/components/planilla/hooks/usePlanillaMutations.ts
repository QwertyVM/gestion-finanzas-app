'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import type {
  PlanillaCelda,
  PlanillaColumna,
  PlanillaResponse,
} from '@/lib/finanzas/planilla-types';
import type { DetalleItemData, MonedaDetalleInfo } from '@/components/modals/ModalDetalleGasto';
import type { IngresoItem } from '@/components/dashboard/IngresoCardMobile';
import type { RecordModalOptions, TipoRecordModal } from '@/context/FinanzasContext';

export interface ActiveCellPopover {
  celda: PlanillaCelda;
  concepto: string;
  anchorRect: { top: number; left: number; bottom: number; right: number; width: number };
}

async function assertOk(res: Response, fallbackMsg: string) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error || fallbackMsg);
  }
}

function patchCeldaEstadoOptimista(
  prev: PlanillaResponse | null,
  celda: PlanillaCelda,
  nuevoEstado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO'
): PlanillaResponse | null {
  if (!prev) return prev;
  return {
    ...prev,
    secciones: prev.secciones.map((sec) => ({
      ...sec,
      filas: sec.filas.map((fila) => {
        const target = fila.celdas[celda.columnaId];
        if (!target || target.itemId !== celda.itemId) return fila;
        return {
          ...fila,
          celdas: {
            ...fila.celdas,
            [celda.columnaId]: { ...target, estado: nuevoEstado },
          },
        };
      }),
    })),
  };
}

interface UsePlanillaMutationsParams {
  data: PlanillaResponse | null;
  setData: React.Dispatch<React.SetStateAction<PlanillaResponse | null>>;
  realCurrent: string;
  fetchPlanilla: (silent?: boolean) => Promise<void>;
  openRecordModal: (type?: TipoRecordModal, options?: RecordModalOptions) => void;
}

export function usePlanillaMutations({
  data,
  setData,
  realCurrent,
  fetchPlanilla,
  openRecordModal,
}: UsePlanillaMutationsParams) {
  const [mutating, setMutating] = useState(false);
  const [mutatingCellKey, setMutatingCellKey] = useState<string | null>(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [activePopover, setActivePopover] = useState<ActiveCellPopover | null>(null);
  const [detalleItem, setDetalleItem] = useState<DetalleItemData | null>(null);
  const [ingresoEdit, setIngresoEdit] = useState<{ item: IngresoItem; periodo: string } | null>(null);

  const actualizarCeldaEstado = useCallback(
    async (celda: PlanillaCelda, nuevoEstado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO') => {
      const cellKey = `${celda.itemId}:${celda.columnaId}`;
      if (mutatingCellKey === cellKey) return;

      const snapshot = data;
      setMutating(true);
      setMutatingCellKey(cellKey);
      // Actualización optimista inmediata de la celda
      setData((prev) => patchCeldaEstadoOptimista(prev, celda, nuevoEstado));

      try {
        let res: Response;
        if (celda.tipo === 'FIJO') {
          res = await fetch('/api/fijos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              costoFijoId: celda.dbId,
              periodo: celda.periodo,
              estado: nuevoEstado,
            }),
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
        await assertOk(res, 'Error al actualizar estado');
        toast.success(`Marcado como ${nuevoEstado.toLowerCase()}`);
        setActivePopover(null);
        await fetchPlanilla(true);
      } catch (e: any) {
        // Revertir estado optimista si falla
        setData(snapshot);
        toast.error(e?.message || 'Error al actualizar estado');
      } finally {
        setMutating(false);
        setMutatingCellKey(null);
      }
    },
    [data, mutatingCellKey, setData, fetchPlanilla]
  );

  const togglePagoRapido = useCallback(
    async (celda: PlanillaCelda) => {
      const siguienteEstado: 'PENDIENTE' | 'PAGADO' =
        celda.estado === 'PAGADO' ? 'PENDIENTE' : 'PAGADO';
      await actualizarCeldaEstado(celda, siguienteEstado);
    },
    [actualizarCeldaEstado]
  );

  const actualizarCeldaMonto = useCallback(
    async (celda: PlanillaCelda, nuevoMontoPEN: number, monedaInfo?: MonedaDetalleInfo) => {
      setMutating(true);
      try {
        const payloadMoneda = monedaInfo
          ? {
              monedaOriginal: monedaInfo.monedaOriginal,
              montoOriginal: monedaInfo.montoOriginal ?? null,
              tipoCambio: monedaInfo.tipoCambio,
            }
          : {};

        let res: Response;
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
            body: JSON.stringify({ cuotaId: celda.dbId, monto: nuevoMontoPEN, ...payloadMoneda }),
          });
        } else {
          res = await fetch('/api/gastos', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: celda.dbId, monto: nuevoMontoPEN, ...payloadMoneda }),
          });
        }
        await assertOk(res, 'Error al guardar monto');
        toast.success('Monto actualizado');
        setActivePopover(null);
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al guardar monto');
      } finally {
        setMutating(false);
      }
    },
    [fetchPlanilla]
  );

  const reasignarCeldaIngreso = useCallback(
    async (celda: PlanillaCelda, nuevoIngresoId: string | null) => {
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
        await assertOk(res, 'Error al mover de columna');
        toast.success('Compromiso movido de columna');
        setActivePopover(null);
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al reasignar columna');
      } finally {
        setMutating(false);
      }
    },
    [fetchPlanilla]
  );

  const abrirDetalleCelda = useCallback(async (celda: PlanillaCelda) => {
    setLoadingDetalle(true);
    try {
      const qs = new URLSearchParams({
        tipo: celda.tipo,
        dbId: celda.dbId,
        periodo: celda.periodo,
      });
      const res = await fetch(`/api/finanzas/detalle?${qs.toString()}`, { cache: 'no-store' });
      await assertOk(res, 'No se pudo cargar el detalle del registro');
      const detalle: DetalleItemData = await res.json();
      setDetalleItem(detalle);
    } catch (e: any) {
      toast.error(e?.message || 'Error al abrir el detalle');
    } finally {
      setLoadingDetalle(false);
    }
  }, []);

  const handleEditarColumnaIngreso = useCallback(
    (col: PlanillaColumna) => {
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
    },
    [openRecordModal, data?.sueldoBaseMensual]
  );

  const handleEliminarIngreso = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/ingresos?id=${id}`, { method: 'DELETE' });
        await assertOk(res, 'Error al eliminar ingreso');
        toast.success('Ingreso eliminado');
        setIngresoEdit(null);
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al eliminar ingreso');
      }
    },
    [fetchPlanilla]
  );

  const handleCambiarEstadoModal = useCallback(
    async (item: DetalleItemData, nuevoEstado: string) => {
      try {
        const periodo = item.periodoPago || realCurrent;
        let res: Response;
        if (item.tipo === 'FIJO') {
          res = await fetch('/api/fijos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ costoFijoId: item.dbId, periodo, estado: nuevoEstado }),
          });
        } else if (item.tipo === 'PRESTAMO') {
          res = await fetch('/api/prestamos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cuotaId: item.dbId, estado: nuevoEstado }),
          });
        } else {
          res = await fetch('/api/gastos', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: item.dbId, estado: nuevoEstado }),
          });
        }
        await assertOk(res, 'Error al actualizar estado');
        toast.success(`Estado actualizado a ${nuevoEstado}`);
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al actualizar estado');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  const handleGuardarMontoModal = useCallback(
    async (item: DetalleItemData, nuevoMonto: number, monedaInfo?: MonedaDetalleInfo) => {
      try {
        const periodo = item.periodoPago || realCurrent;
        const extra = monedaInfo
          ? {
              monedaOriginal: monedaInfo.monedaOriginal,
              montoOriginal: monedaInfo.montoOriginal ?? null,
              tipoCambio: monedaInfo.tipoCambio,
            }
          : {};
        let res: Response;
        if (item.tipo === 'FIJO') {
          res = await fetch('/api/fijos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ costoFijoId: item.dbId, periodo, monto: nuevoMonto, ...extra }),
          });
        } else if (item.tipo === 'PRESTAMO') {
          res = await fetch('/api/prestamos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cuotaId: item.dbId, monto: nuevoMonto, ...extra }),
          });
        } else {
          res = await fetch('/api/gastos', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: item.dbId, monto: nuevoMonto, ...extra }),
          });
        }
        await assertOk(res, 'Error al guardar monto');
        toast.success('Monto guardado');
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al guardar monto');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  const handleEliminarModal = useCallback(
    async (item: DetalleItemData) => {
      try {
        const periodo = item.periodoPago || realCurrent;
        let res: Response;
        if (item.tipo === 'FIJO') {
          res = await fetch('/api/fijos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ costoFijoId: item.dbId, periodo, excluido: true }),
          });
        } else if (item.tipo === 'PRESTAMO') {
          const confirmar = window.confirm(
            'Esto eliminará el préstamo bancario completo y todas sus cuotas. ¿Deseas continuar?'
          );
          if (!confirmar) return;
          res = await fetch(`/api/prestamos?id=${item.prestamoId || item.dbId}`, {
            method: 'DELETE',
          });
        } else {
          res = await fetch(`/api/gastos?id=${item.dbId}`, { method: 'DELETE' });
        }
        await assertOk(res, 'Error al eliminar registro');
        toast.success('Registro eliminado');
        setDetalleItem(null);
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al eliminar registro');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  const handleGuardarConceptoModal = useCallback(
    async (item: DetalleItemData, nuevoConcepto: string) => {
      try {
        const periodo = item.periodoPago || realCurrent;
        let res: Response;
        if (item.tipo === 'FIJO') {
          res = await fetch('/api/fijos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ costoFijoId: item.dbId, periodo, concepto: nuevoConcepto }),
          });
        } else if (item.tipo === 'PRESTAMO') {
          res = await fetch('/api/prestamos', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: item.prestamoId, concepto: nuevoConcepto }),
          });
        } else {
          res = await fetch('/api/gastos', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: item.dbId, concepto: nuevoConcepto }),
          });
        }
        await assertOk(res, 'Error al actualizar concepto');
        toast.success('Concepto actualizado');
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al actualizar concepto');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  const handleGuardarNotasModal = useCallback(
    async (item: DetalleItemData, notas: string) => {
      try {
        const periodo = item.periodoPago || realCurrent;
        const res =
          item.tipo === 'FIJO'
            ? await fetch('/api/fijos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ costoFijoId: item.dbId, periodo, notas }),
              })
            : await fetch('/api/gastos', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: item.dbId, notas }),
              });
        await assertOk(res, 'Error al guardar notas');
        toast.success('Notas guardadas');
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al guardar notas');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  const handleCambiarIngresoModal = useCallback(
    async (item: DetalleItemData, ingresoId: string | null) => {
      try {
        const res = await fetch('/api/finanzas/asignar-ingreso', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: item.id,
            tipo: item.tipo,
            ingresoId,
            periodo: item.periodoPago || realCurrent,
          }),
        });
        await assertOk(res, 'Error al cambiar fuente de ingreso');
        toast.success('Fuente de ingreso actualizada');
        await fetchPlanilla(true);
      } catch (e: any) {
        toast.error(e?.message || 'Error al actualizar fuente de ingreso');
        throw e;
      }
    },
    [fetchPlanilla, realCurrent]
  );

  return {
    mutating,
    mutatingCellKey,
    loadingDetalle,
    activePopover,
    setActivePopover,
    detalleItem,
    setDetalleItem,
    ingresoEdit,
    setIngresoEdit,
    actualizarCeldaEstado,
    togglePagoRapido,
    actualizarCeldaMonto,
    reasignarCeldaIngreso,
    abrirDetalleCelda,
    handleEditarColumnaIngreso,
    handleEliminarIngreso,
    handleCambiarEstadoModal,
    handleGuardarMontoModal,
    handleEliminarModal,
    handleGuardarConceptoModal,
    handleGuardarNotasModal,
    handleCambiarIngresoModal,
  };
}
