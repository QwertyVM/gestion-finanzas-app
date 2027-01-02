'use client';

import { useMemo } from 'react';
import type { ResumenFinanciero } from '@/lib/finanzas-service';

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

export function useExecutiveData(resumen: ResumenFinanciero | null, periodo: string) {
  const moneda = resumen?.config?.monedaSimbolo || 'S/';

  const mesActual = parseInt(periodo.split('-')[1], 10);
  const esMesEspecial = mesActual === 7 || mesActual === 12 || mesActual === 3;
  const labelEspecial =
    mesActual === 7 || mesActual === 12
      ? 'Gratificación'
      : mesActual === 3
        ? 'Utilidades'
        : '';

  const distribucionEgresos = useMemo(() => {
    if (!resumen?.totalesPorClasificacion) return [];
    const tot = resumen.totalesPorClasificacion;
    return [
      { name: 'Costos Fijos', value: tot.fijos, color: 'var(--chart-fixed)', dot: 'bg-pastel-indigo-fg' },
      { name: 'Préstamos', value: tot.prestamos, color: 'var(--chart-loan)', dot: 'bg-pastel-lavender-fg' },
      { name: 'Cuotas Tarjeta', value: tot.cuotas, color: 'var(--chart-installment)', dot: 'bg-pastel-amber-fg' },
      { name: 'Variables', value: tot.variables, color: 'var(--chart-variable)', dot: 'bg-pastel-rose-fg' },
    ].filter((item) => item.value > 0);
  }, [resumen]);

  const datosFlujo6Meses = useMemo(() => {
    if (!resumen?.proyeccionMultiMes) return [];
    return resumen.proyeccionMultiMes.slice(0, 6).map((m) => {
      const [year, month] = m.periodo.split('-');
      const label = `${MESES_CORTOS[parseInt(month, 10) - 1]} ${year.slice(2)}`;
      return {
        mes: label,
        periodo: m.periodo,
        Ingresos: m.ingresos,
        Egresos: m.egresos,
        Libre: m.disponible,
      };
    });
  }, [resumen]);

  const topCategorias = useMemo(() => {
    const cats = resumen?.analisisCategorias?.categorias || [];
    if (cats.length <= 6) return cats;
    const top5 = cats.slice(0, 5);
    const resto = cats.slice(5);
    const restoMonto = Number(resto.reduce((acc, c) => acc + c.totalMonto, 0).toFixed(2));
    const restoPct = Number(resto.reduce((acc, c) => acc + c.porcentaje, 0).toFixed(1));
    const restoConteo = resto.reduce((acc, c) => acc + c.conteoItems, 0);
    return [
      ...top5,
      {
        id: 'otras',
        nombre: `Otras (${resto.length})`,
        color: '#94a3b8',
        icono: 'Tag',
        totalMonto: restoMonto,
        porcentaje: restoPct,
        conteoItems: restoConteo,
      },
    ];
  }, [resumen]);

  const prestamosActivos = useMemo(() => {
    if (!resumen?.prestamos) return [];
    return resumen.prestamos
      .filter((p) => p.mensajePeriodo !== 'Finalizado')
      .map((p) => {
        const pagada = p.estado === 'PAGADO' || p.estado === 'ADELANTADO';
        const cuotasRestantes = Math.max(0, p.cuotasTotales - p.cuotaActual + (pagada ? 0 : 1));
        const progreso = Math.min(100, Math.round((p.cuotaActual / p.cuotasTotales) * 100));
        const saldoAprox = Math.max(0, cuotasRestantes * p.montoCuota);
        return {
          id: p.id,
          banco: p.banco,
          concepto: p.concepto,
          cuotaActual: p.cuotaActual,
          cuotasTotales: p.cuotasTotales,
          progreso,
          montoCuota: p.montoCuota,
          saldoAprox,
          estado: p.estado,
          diaPago: p.diaPago,
          monedaOriginal: p.monedaOriginal,
          montoOriginal: p.montoOriginal,
        };
      });
  }, [resumen]);

  const deudaPrestamos = useMemo(
    () => prestamosActivos.reduce((acc, p) => acc + p.saldoAprox, 0),
    [prestamosActivos]
  );

  const sueldoBase = resumen?.config?.sueldoBaseMensual ?? 0;
  const totalIngresos = resumen?.totalIngresos ?? 0;
  const totalEgresos = resumen?.totalEgresos ?? 0;
  const totalPagado = resumen?.totalPagado ?? 0;
  const totalAdelantado = resumen?.totalAdelantado ?? 0;
  const totalPendiente = resumen?.totalPendiente ?? 0;
  const disponibleNeto = resumen?.dineroDisponibleNeto ?? 0;
  const disponibleEsPositivo = disponibleNeto >= 0;
  const porcentajeLiquidado =
    totalEgresos > 0 ? Math.min(100, Math.round(((totalPagado + totalAdelantado) / totalEgresos) * 100)) : 0;

  return {
    moneda,
    esMesEspecial,
    labelEspecial,
    distribucionEgresos,
    datosFlujo6Meses,
    topCategorias,
    prestamosActivos,
    deudaPrestamos,
    analisisMediosPago: resumen?.analisisMediosPago,
    resumenTarjetasDeuda: resumen?.resumenTarjetasDeuda,
    resumenDivisas: resumen?.resumenDivisas,
    sueldoBase,
    totalIngresos,
    totalEgresos,
    totalPagado,
    totalAdelantado,
    totalPendiente,
    disponibleNeto,
    disponibleEsPositivo,
    porcentajeLiquidado,
  };
}
