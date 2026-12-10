'use client';

import React from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { DashboardStateFallbacks } from '@/components/dashboard/DashboardStateFallbacks';
import { ModalDetalleGasto } from '@/components/modals/ModalDetalleGasto';
import { ModalEditarIngreso } from '@/components/modals/ModalEditarIngreso';
import { usePlanillaFinanciera } from './hooks/usePlanillaFinanciera';
import { PlanillaHeaderToolbar } from './PlanillaHeaderToolbar';
import { PlanillaKpiStrip } from './PlanillaKpiStrip';
import { PlanillaFiltrosBar } from './PlanillaFiltrosBar';
import { PlanillaTabla } from './PlanillaTabla';
import { PlanillaCellEditorPopover } from './PlanillaCellEditorPopover';
import { PlanillaLeyendaFooter } from './PlanillaLeyendaFooter';

export function PlanillaClient() {
  const p = usePlanillaFinanciera();

  if (!p.usuarioActual) {
    return <DashboardStateFallbacks tipo="NO_AUTH" />;
  }

  if (p.loading && !p.data) {
    return <TableSkeleton rows={10} />;
  }

  if (p.error && !p.data) {
    return (
      <DashboardStateFallbacks
        tipo="ERROR"
        mensajeError={p.error}
        onReintentar={() => p.fetchPlanilla(false)}
      />
    );
  }

  if (!p.data) {
    return <DashboardStateFallbacks tipo="VACIO" />;
  }

  const selectedCellKey = p.activePopover
    ? `${p.activePopover.celda.itemId}:${p.activePopover.celda.columnaId}`
    : null;

  const ingresosPopoverPeriodo = p.activePopover
    ? p.data.ingresosPorPeriodo[p.activePopover.celda.periodo] || []
    : [];

  const ingresosDetallePeriodo = p.detalleItem?.periodoPago
    ? p.data.ingresosPorPeriodo[p.detalleItem.periodoPago] || []
    : [];

  return (
    <div className="space-y-3.5">
      <PlanillaHeaderToolbar
        inicio={p.inicio}
        meses={p.meses}
        onChangeMeses={p.setMeses}
        onNavegar={p.navegarVentana}
        onIrHoy={p.irAHoy}
        onExportCsv={p.handleExportCsv}
      />

      <PlanillaKpiStrip
        moneda={p.data.moneda}
        totalIngresos={p.data.resumenVentana.totalIngresos}
        totalEgresoEfectivo={p.data.resumenVentana.totalEgresoEfectivo}
        totalPendiente={p.data.resumenVentana.totalPendiente}
        totalAdelantado={p.data.resumenVentana.totalAdelantado}
        totalResto={p.data.resumenVentana.totalResto}
        porcentajeAhorro={p.data.resumenVentana.porcentajeAhorro}
      />

      <PlanillaFiltrosBar
        agruparPor={p.agruparPor}
        onChangeAgruparPor={p.setAgruparPor}
        filtroEstado={p.filtroEstado}
        onChangeFiltroEstado={p.setFiltroEstado}
        conteoEstados={p.data.conteoPorEstado}
        busqueda={p.busqueda}
        onChangeBusqueda={p.setBusqueda}
        filtroMedio={p.filtroMedio}
        onChangeFiltroMedio={p.setFiltroMedio}
        mediosDisponibles={p.data.mediosPagoDisponibles}
        estanTodasColapsadas={p.estanTodasColapsadas}
        onToggleColapsarTodas={p.toggleColapsarTodas}
        hayFiltrosActivos={p.hayFiltrosActivos}
        onLimpiarFiltros={p.limpiarFiltros}
      />

      <PlanillaTabla
        columnas={p.data.columnas}
        secciones={p.seccionesFiltradas}
        moneda={p.data.moneda}
        filtroEstado={p.filtroEstado}
        filtroMedio={p.filtroMedio}
        busqueda={p.busqueda}
        hayFiltrosActivos={p.hayFiltrosActivos}
        totalesFiltradosPorColumna={p.totalesFiltradosPorColumna}
        totalDeudaPendiente={p.data.resumenVentana.totalDeudaPendiente}
        totalDeudaFiltrada={p.totalDeudaFiltrada}
        colapsadas={p.colapsadas}
        onToggleColapsar={p.toggleSeccion}
        selectedCellKey={selectedCellKey}
        onSelectCelda={(celda, concepto, rect) =>
          p.setActivePopover({
            celda,
            concepto,
            anchorRect: {
              top: rect.top,
              left: rect.left,
              bottom: rect.bottom,
              right: rect.right,
              width: rect.width,
            },
          })
        }
        onTogglePagoRapido={p.togglePagoRapido}
        onEditarIngresoColumna={p.handleEditarColumnaIngreso}
        onScrollTabla={() => p.setActivePopover(null)}
      />

      <PlanillaLeyendaFooter
        moneda={p.data.moneda}
        tipoCambioUSD={p.data.tipoCambioUSD}
      />

      <PlanillaCellEditorPopover
        active={p.activePopover}
        moneda={p.data.moneda}
        tipoCambioGlobal={p.data.tipoCambioUSD}
        ingresosPeriodo={ingresosPopoverPeriodo}
        mutating={p.mutating}
        onClose={() => p.setActivePopover(null)}
        onGuardarMonto={p.actualizarCeldaMonto}
        onCambiarEstado={p.actualizarCeldaEstado}
        onReasignarIngreso={p.reasignarCeldaIngreso}
        onAbrirDetalle={(celda) => p.setDetalleItem(celda.detallePayload)}
      />

      <ModalDetalleGasto
        item={p.detalleItem}
        onClose={() => p.setDetalleItem(null)}
        onCambiarEstado={p.handleCambiarEstadoModal}
        onGuardarMonto={p.handleGuardarMontoModal}
        onEliminarGasto={p.handleEliminarModal}
        onGuardarConcepto={p.handleGuardarConceptoModal}
        onGuardarNotas={p.handleGuardarNotasModal}
        onCambiarIngresoAsignado={p.handleCambiarIngresoModal}
        ingresosMes={ingresosDetallePeriodo}
        tarjetas={p.data.tarjetas}
        monedaSimbolo={p.data.moneda}
      />

      <ModalEditarIngreso
        isOpen={Boolean(p.ingresoEdit)}
        ingreso={p.ingresoEdit?.item || null}
        periodoActual={p.ingresoEdit?.periodo || p.data.periodoActual}
        moneda={p.data.moneda}
        onClose={() => {
          p.setIngresoEdit(null);
          p.fetchPlanilla(true);
        }}
        onEliminarIngreso={p.handleEliminarIngreso}
      />
    </div>
  );
}
