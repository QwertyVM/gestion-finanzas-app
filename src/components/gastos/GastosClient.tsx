'use client';

import React, { useMemo } from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useGastosManager } from './hooks/useGastosManager';
import { GastosHeader } from './GastosHeader';
import { GastosFiltrosBar } from './GastosFiltrosBar';
import { GastosMesTabla } from './GastosMesTabla';
import { GastosSiguienteMesTabla } from './GastosSiguienteMesTabla';
import { ComprasCuotasSection } from './ComprasCuotasSection';
import { GastosModals } from './GastosModals';

export function GastosClient() {
  const m = useGastosManager();

  const totalGastosMes = useMemo(
    () => m.listaGastos.reduce((sum, g) => sum + (g.monto || 0), 0),
    [m.listaGastos]
  );

  const totalPagadoMes = useMemo(
    () =>
      m.listaGastos
        .filter((g) => g.estado === 'PAGADO' || g.estado === 'ADELANTADO')
        .reduce((sum, g) => sum + (g.monto || 0), 0),
    [m.listaGastos]
  );

  const totalPendienteMes = useMemo(
    () =>
      m.listaGastos
        .filter((g) => g.estado !== 'PAGADO' && g.estado !== 'ADELANTADO')
        .reduce((sum, g) => sum + (g.monto || 0), 0),
    [m.listaGastos]
  );

  const totalSiguienteMes = useMemo(
    () => m.tarjetas.reduce((acc, t) => acc + (t.totalSiguientePeriodo || 0), 0),
    [m.tarjetas]
  );

  if (m.loading && !m.resumen) {
    return <TableSkeleton rows={8} />;
  }

  return (
    <div className="space-y-6">
      <GastosHeader
        periodo={m.periodo}
        irMesAnterior={m.irMesAnterior}
        irMesSiguiente={m.irMesSiguiente}
        puedeIrMesAnterior={m.puedeIrMesAnterior}
        prefetchMesAnterior={m.prefetchMesAnterior}
        prefetchMesSiguiente={m.prefetchMesSiguiente}
        vistaActiva={m.vistaActiva}
        setVistaActiva={m.setVistaActiva}
        totalComprasCuotas={m.comprasCuotas.length}
        openRecordModal={m.openRecordModal}
        totalGastosMes={totalGastosMes}
        totalPagadoMes={totalPagadoMes}
        totalPendienteMes={totalPendienteMes}
        totalSiguienteMes={totalSiguienteMes}
        moneda={m.moneda}
        filtroEstadoActual={m.filtroEstado}
        onSelectFiltroKpi={m.setFiltroEstado}
        onScrollToSiguiente={() => {
          document.getElementById('seccion-proximo-mes')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {m.vistaActiva === 'COMPRAS_CUOTAS' ? (
        <ComprasCuotasSection
          comprasCuotas={m.comprasCuotas}
          loadingCuotas={m.loadingCuotas}
          moneda={m.moneda}
          compraDesplegada={m.compraDesplegada}
          onToggleDesplegar={(padreId) =>
            m.setCompraDesplegada(m.compraDesplegada === padreId ? null : padreId)
          }
          deletingCompraId={m.deletingCompraId}
          onEliminarCompraCompleta={m.setCompraParaEliminar}
        />
      ) : (
        <>
          <GastosFiltrosBar
            filtroEstado={m.filtroEstado}
            onFiltroEstadoChange={m.setFiltroEstado}
            filtroTarjeta={m.filtroTarjeta}
            onFiltroTarjetaChange={m.setFiltroTarjeta}
            tarjetasDisponibles={m.tarjetas.map((t: any) => ({
              id: t.id,
              nombre: t.nombre,
              color: t.color,
            }))}
            busqueda={m.busqueda}
            onBusquedaChange={m.setBusqueda}
            totalItems={m.listaGastos.length}
            totalCoincidencias={m.listaGastos.length}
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

          <div id="seccion-proximo-mes">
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
          </div>
        </>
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
