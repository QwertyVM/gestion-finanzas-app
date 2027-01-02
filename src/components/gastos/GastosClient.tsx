'use client';

import React from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useGastosManager } from './hooks/useGastosManager';
import { GastosHeader } from './GastosHeader';
import { GastosKpiStrip } from './GastosKpiStrip';
import { GastosMediosStrip } from './GastosMediosStrip';
import { GastosFiltrosBar } from './GastosFiltrosBar';
import { GastosMesTabla } from './GastosMesTabla';
import { GastosSiguienteMesTabla } from './GastosSiguienteMesTabla';
import { ComprasCuotasSection } from './ComprasCuotasSection';
import { GastosModals } from './GastosModals';

export function GastosClient() {
  const m = useGastosManager();

  if (m.loading && !m.resumen) {
    return <TableSkeleton rows={8} />;
  }

  const resumenGastos = m.resumen?.resumenGastosOperacion;

  return (
    <div className="space-y-5">
      <GastosHeader
        periodo={m.periodo}
        irMesAnterior={m.irMesAnterior}
        irMesSiguiente={m.irMesSiguiente}
        puedeIrMesAnterior={m.puedeIrMesAnterior}
        prefetchMesAnterior={m.prefetchMesAnterior}
        prefetchMesSiguiente={m.prefetchMesSiguiente}
        vistaActiva={m.vistaActiva}
        setVistaActiva={m.setVistaActiva}
        conteoMes={resumenGastos?.conteoTotal ?? m.listaGastos.length}
        conteoSiguiente={resumenGastos?.conteoSiguienteMes ?? 0}
        totalComprasCuotas={m.comprasCuotas.length}
        openRecordModal={m.openRecordModal}
      />

      {m.vistaActiva === 'MES' && (
        <div className="space-y-4">
          <GastosKpiStrip
            resumenGastos={resumenGastos}
            moneda={m.moneda}
            filtroEstadoActual={m.filtroEstado}
            onSelectFiltroKpi={m.setFiltroEstado}
            onGoProximoCorte={() => m.setVistaActiva('PROXIMO_CORTE')}
          />

          <GastosMediosStrip
            porMedioPago={resumenGastos?.porMedioPago || []}
            totalMes={resumenGastos?.totalMes ?? 0}
            conteoTotal={resumenGastos?.conteoTotal ?? 0}
            filtroTarjeta={m.filtroTarjeta}
            onSelectMedio={m.setFiltroTarjeta}
            moneda={m.moneda}
          />

          <GastosFiltrosBar
            filtroEstado={m.filtroEstado}
            onFiltroEstadoChange={m.setFiltroEstado}
            busqueda={m.busqueda}
            onBusquedaChange={m.setBusqueda}
            totalItems={m.listaGastos.length}
            todosSeleccionados={m.todosSeleccionados}
            onToggleSelectAll={() =>
              m.selectAllGastos(m.listaGastos.map((g) => ({ id: g.id, monto: g.monto })))
            }
          />

          <GastosMesTabla
            gastos={m.listaGastos}
            selectedGastoIds={m.selectedGastoIds}
            moneda={m.moneda}
            periodo={m.periodo}
            busqueda={m.busqueda}
            onSelectRow={(g) => m.setDetalleGasto(m.adaptGastoToDetalle(g))}
            onToggleSelectGasto={m.toggleSelectGasto}
            onCambiarEstadoItem={m.handleCambiarEstadoItem}
            onClickTrash={(g) =>
              g.totalCuotas > 1
                ? m.setGastoParaEliminar(g)
                : m.handleEliminarGastoDirecto(g.id, g.concepto, false)
            }
          />
        </div>
      )}

      {m.vistaActiva === 'PROXIMO_CORTE' && (
        <GastosSiguienteMesTabla
          tarjetas={m.tarjetas}
          moneda={m.moneda}
          onSelectRow={(g, t) =>
            m.setDetalleGasto(
              m.adaptGastoToDetalle({
                ...g,
                tarjetaNombre: t.nombre,
                tarjetaColor: t.color,
                metodoPago: 'TARJETA_CREDITO',
              })
            )
          }
          onClickTrash={(g) =>
            g.totalCuotas > 1
              ? m.setGastoParaEliminar(g)
              : m.handleEliminarGastoDirecto(g.id, g.concepto, false)
          }
        />
      )}

      {m.vistaActiva === 'COMPRAS_CUOTAS' && (
        <ComprasCuotasSection
          comprasCuotas={m.comprasCuotas}
          resumenCuotas={m.resumenCuotas}
          loadingCuotas={m.loadingCuotas}
          moneda={m.moneda}
          compraDesplegada={m.compraDesplegada}
          onToggleDesplegar={(padreId) =>
            m.setCompraDesplegada(m.compraDesplegada === padreId ? null : padreId)
          }
          deletingCompraId={m.deletingCompraId}
          onEliminarCompraCompleta={m.setCompraParaEliminar}
        />
      )}

      <GastosModals
        periodo={m.periodo}
        moneda={m.moneda}
        tarjetas={m.tarjetas}
        ingresosMes={m.resumen?.ingresos || []}
        gastoParaEliminar={m.gastoParaEliminar}
        eliminandoGasto={m.eliminandoGasto}
        onCloseEliminarCuota={() => m.setGastoParaEliminar(null)}
        onEliminarSoloMes={() =>
          m.handleEliminarGastoDirecto(m.gastoParaEliminar.id, m.gastoParaEliminar.concepto, false)
        }
        onEliminarTodaLaSerie={() =>
          m.handleEliminarGastoDirecto(m.gastoParaEliminar.id, m.gastoParaEliminar.concepto, true)
        }
        compraParaEliminar={m.compraParaEliminar}
        deletingCompraId={m.deletingCompraId}
        onCloseEliminarCompra={() => m.setCompraParaEliminar(null)}
        onConfirmarEliminarCompra={() => {
          if (m.compraParaEliminar) {
            m.handleEliminarCompraCuotasCompleta(m.compraParaEliminar);
          }
        }}
        detalleGasto={m.detalleGasto}
        onCloseDetalle={() => m.setDetalleGasto(null)}
        onCambiarEstadoDetalle={async (item, nuevoEstado) => {
          await m.handleCambiarEstadoItem(item.dbId, nuevoEstado);
          m.setDetalleGasto((prev) => (prev ? { ...prev, estado: nuevoEstado as any } : null));
        }}
        onGuardarMonto={m.handleGuardarMonto}
        onEliminarGasto={m.handleEliminarGasto}
        onCambiarClasificacion={m.handleCambiarClasificacion}
        onGuardarConcepto={m.handleGuardarConcepto}
        onCambiarCategoria={m.handleCambiarCategoria}
        onGuardarNotas={m.handleGuardarNotas}
        onCambiarMetodoPago={m.handleCambiarMetodoPago}
        onCambiarIngresoAsignado={m.handleCambiarIngresoAsignado}
      />
    </div>
  );
}
