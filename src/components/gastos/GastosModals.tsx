'use client';

import React from 'react';
import { ModalDetalleGasto } from '@/components/modals/ModalDetalleGasto';
import { ModalEliminarCuota } from './ModalEliminarCuota';
import { ModalConfirmarEliminarCompra } from './ModalConfirmarEliminarCompra';

interface GastosModalsProps {
  periodo: string;
  moneda: string;
  tarjetas: any[];
  ingresosMes: any[];
  gastoParaEliminar: any;
  eliminandoGasto: boolean;
  onCloseEliminarCuota: () => void;
  onEliminarSoloMes: () => void;
  onEliminarTodaLaSerie: () => void;
  compraParaEliminar: any;
  deletingCompraId: string | null;
  onCloseEliminarCompra: () => void;
  onConfirmarEliminarCompra: () => void;
  detalleGasto: any;
  onCloseDetalle: () => void;
  onCambiarEstadoDetalle: (item: any, nuevoEstado: string) => Promise<void>;
  onGuardarMonto: any;
  onEliminarGasto: any;
  onCambiarClasificacion: any;
  onGuardarConcepto: any;
  onCambiarCategoria: any;
  onGuardarNotas: any;
  onCambiarMetodoPago: any;
  onCambiarIngresoAsignado: any;
}

export function GastosModals({
  periodo,
  moneda,
  tarjetas,
  ingresosMes,
  gastoParaEliminar,
  eliminandoGasto,
  onCloseEliminarCuota,
  onEliminarSoloMes,
  onEliminarTodaLaSerie,
  compraParaEliminar,
  deletingCompraId,
  onCloseEliminarCompra,
  onConfirmarEliminarCompra,
  detalleGasto,
  onCloseDetalle,
  onCambiarEstadoDetalle,
  onGuardarMonto,
  onEliminarGasto,
  onCambiarClasificacion,
  onGuardarConcepto,
  onCambiarCategoria,
  onGuardarNotas,
  onCambiarMetodoPago,
  onCambiarIngresoAsignado,
}: GastosModalsProps) {
  return (
    <>
      <ModalEliminarCuota
        gasto={gastoParaEliminar}
        periodo={periodo}
        moneda={moneda}
        eliminando={eliminandoGasto}
        onClose={onCloseEliminarCuota}
        onEliminarSoloMes={onEliminarSoloMes}
        onEliminarTodaLaSerie={onEliminarTodaLaSerie}
      />

      <ModalConfirmarEliminarCompra
        compra={compraParaEliminar}
        moneda={moneda}
        isDeleting={Boolean(deletingCompraId)}
        onClose={onCloseEliminarCompra}
        onConfirmar={onConfirmarEliminarCompra}
      />

      <ModalDetalleGasto
        item={detalleGasto}
        onClose={onCloseDetalle}
        onCambiarEstado={onCambiarEstadoDetalle}
        onGuardarMonto={onGuardarMonto}
        onEliminarGasto={onEliminarGasto}
        onCambiarClasificacion={onCambiarClasificacion}
        onGuardarConcepto={onGuardarConcepto}
        onCambiarCategoria={onCambiarCategoria}
        onGuardarNotas={onGuardarNotas}
        onCambiarMetodoPago={onCambiarMetodoPago}
        onCambiarIngresoAsignado={onCambiarIngresoAsignado}
        ingresosMes={ingresosMes}
        tarjetas={tarjetas}
        monedaSimbolo={moneda}
      />
    </>
  );
}
