'use client';

import React from 'react';
import { usePresupuestoOperativo } from '@/components/presupuesto-operativo/hooks/usePresupuestoOperativo';
import { PresupuestoOperativoHeader } from '@/components/presupuesto-operativo/PresupuestoOperativoHeader';
import { BridgeCashFlowCard } from '@/components/presupuesto-operativo/BridgeCashFlowCard';
import { RunwayVelocimetroCard } from '@/components/presupuesto-operativo/RunwayVelocimetroCard';
import { SobresGastosGrid } from '@/components/presupuesto-operativo/SobresGastosGrid';
import { DashboardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Gauge } from 'lucide-react';

export default function PresupuestoOperativoPage() {
  const {
    data,
    loading,
    moneda,
    sobresLocales,
    sobreBolsillo,
    runwayBolsilloActivo,
    diaPagoSueldo,
    sumaPorcentajes,
    sumaMontos,
    descuadrePorcentaje,
    irMesAnterior,
    irMesSiguiente,
    puedeIrMesAnterior,
    actualizarPorcentajeSobre,
    actualizarMontoSobre,
    autoCuadrar100,
    guardarSobre,
    eliminarSobre,
    toggleBloqueo,
    cambiarDiaPago,
    recargar,
  } = usePresupuestoOperativo();

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (!data) {
    return (
      <EmptyState
        icon={<Gauge className="w-5 h-5" />}
        title="No se pudo calcular el presupuesto operativo"
        description="No encontramos datos suficientes para construir el puente de cierre en este periodo."
        action={
          <button type="button" onClick={recargar} className="btn-primary px-4 py-2">
            Reintentar
          </button>
        }
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <PresupuestoOperativoHeader
        nombreMesOrigen={data.nombreMesOrigen}
        nombreMesDestino={data.nombreMesDestino}
        irMesAnterior={irMesAnterior}
        irMesSiguiente={irMesSiguiente}
        puedeIrMesAnterior={puedeIrMesAnterior}
        onRecargar={recargar}
      />

      <section aria-label="Saldo Disponible">
        <BridgeCashFlowCard
          nombreMesOrigen={data.nombreMesOrigen}
          nombreMesDestino={data.nombreMesDestino}
          ingresosCierre={data.ingresosCierreOrigen}
          compromisosCierre={data.compromisosCierreOrigen}
          capitalOperativo={data.capitalOperativoParaVivir}
          estadoSalud={data.estadoSaludCapital}
          moneda={moneda}
        />
      </section>

      <section aria-label="Tus Sobres de Gasto" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Tus Sobres de Gasto
            </h2>
            <p className="text-xs text-muted-foreground">
              Asigna el 100% de tu dinero disponible a tus categorías personalizadas.
            </p>
          </div>
        </div>

        <SobresGastosGrid
          sobres={sobresLocales}
          moneda={moneda}
          sumaPorcentajes={sumaPorcentajes}
          sumaMontos={sumaMontos}
          capitalTotal={data.capitalOperativoParaVivir}
          descuadrePorcentaje={descuadrePorcentaje}
          onActualizarPorcentaje={actualizarPorcentajeSobre}
          onActualizarMonto={actualizarMontoSobre}
          onAutoCuadrar={autoCuadrar100}
          onGuardarSobre={guardarSobre}
          onEliminarSobre={eliminarSobre}
          onToggleBloqueo={toggleBloqueo}
        />
      </section>

      <section aria-label="Runway de Ocio Personal">
        <RunwayVelocimetroCard
          nombreMesDestino={data.nombreMesDestino}
          diasTotales={runwayBolsilloActivo?.diasTotales ?? data.runway.diasTotales}
          semanasCompletas={runwayBolsilloActivo?.semanasCompletas}
          diasRemanentes={runwayBolsilloActivo?.diasRemanentes}
          textoPeriodo={runwayBolsilloActivo?.textoPeriodo}
          limiteDiario={runwayBolsilloActivo?.limiteDiario ?? 0}
          limiteSemanal={runwayBolsilloActivo?.limiteSemanal ?? 0}
          desgloseSemanas={runwayBolsilloActivo?.desgloseSemanas ?? []}
          moneda={moneda}
          diaPagoSueldo={diaPagoSueldo}
          nombreSobre={sobreBolsillo?.nombre ?? 'Bolsillo Personal & Ocio Flexible'}
          montoAsignado={sobreBolsillo?.monto ?? 0}
          porcentajeAsignado={sobreBolsillo?.porcentaje ?? 0}
          onCambiarDiaPago={cambiarDiaPago}
        />
      </section>
    </div>
  );
}
