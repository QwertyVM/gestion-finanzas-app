'use client';

import React from 'react';
import { useFinanzas } from '@/context/FinanzasContext';
import { ExecutiveDashboardSkeleton } from '@/components/common/Skeleton';
import { useExecutiveData } from './executive/hooks/useExecutiveData';
import { ExecutiveDashboardHeader } from './executive/ExecutiveDashboardHeader';
import { ExecutiveGeneralKpis } from './executive/ExecutiveGeneralKpis';
import { ExecutivePaymentMethodChart } from './executive/ExecutivePaymentMethodChart';
import { ExecutiveDonutDistribucion } from './executive/ExecutiveDonutDistribucion';
import { ExecutiveTopCategoriesChart } from './executive/ExecutiveTopCategoriesChart';
import { ExecutiveCashflowChart } from './executive/ExecutiveCashflowChart';
import { ExecutiveTarjetasResumen } from './executive/ExecutiveTarjetasResumen';
import { ExecutiveLoansSection } from './executive/ExecutiveLoansSection';

export function ExecutiveDashboardClient() {
  const {
    periodo,
    irMesAnterior,
    irMesSiguiente,
    puedeIrMesAnterior,
    prefetchMesAnterior,
    prefetchMesSiguiente,
    resumen,
  } = useFinanzas();

  const data = useExecutiveData(resumen, periodo);

  if (!resumen) {
    return <ExecutiveDashboardSkeleton />;
  }

  const deudaTarjetasMes =
    data.resumenTarjetasDeuda?.totales?.mesActualPendiente?.totalSoles ?? 0;

  return (
    <div className="space-y-6">
      <ExecutiveDashboardHeader
        periodo={periodo}
        irMesAnterior={irMesAnterior}
        irMesSiguiente={irMesSiguiente}
        puedeIrMesAnterior={puedeIrMesAnterior}
        prefetchMesAnterior={prefetchMesAnterior}
        prefetchMesSiguiente={prefetchMesSiguiente}
        esMesEspecial={data.esMesEspecial}
        labelEspecial={data.labelEspecial}
        porcentajeLiquidado={data.porcentajeLiquidado}
      />

      <ExecutiveGeneralKpis
        totalIngresos={data.totalIngresos}
        sueldoBase={data.sueldoBase}
        totalEgresos={data.totalEgresos}
        totalPendiente={data.totalPendiente}
        totalAdelantado={data.totalAdelantado}
        disponibleNeto={data.disponibleNeto}
        disponibleEsPositivo={data.disponibleEsPositivo}
        deudaTarjetasMes={deudaTarjetasMes}
        deudaPrestamos={data.deudaPrestamos}
        prestamosActivosCount={data.prestamosActivos.length}
        resumenDivisas={data.resumenDivisas}
        moneda={data.moneda}
      />

      {/* Fila Principal de Gráficos: Gasto por Medio de Pago + Distribución */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ExecutivePaymentMethodChart
          analisis={data.analisisMediosPago}
          moneda={data.moneda}
        />
        <ExecutiveDonutDistribucion
          distribucionEgresos={data.distribucionEgresos}
          totalEgresos={data.totalEgresos}
          moneda={data.moneda}
        />
      </div>

      {/* Fila Secundaria de Gráficos: Top Categorías + Flujo 6 Meses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ExecutiveTopCategoriesChart
          categorias={data.topCategorias}
          moneda={data.moneda}
        />
        <ExecutiveCashflowChart
          datos={data.datosFlujo6Meses}
          moneda={data.moneda}
        />
      </div>

      {/* Resúmenes Operativos Compactos */}
      <ExecutiveTarjetasResumen
        resumenTarjetas={data.resumenTarjetasDeuda}
        moneda={data.moneda}
      />

      {data.prestamosActivos.length > 0 && (
        <ExecutiveLoansSection
          prestamosActivos={data.prestamosActivos}
          moneda={data.moneda}
        />
      )}
    </div>
  );
}
