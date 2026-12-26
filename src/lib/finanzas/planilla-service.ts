import prisma from '@/lib/prisma';
import { TipoIngreso } from '@prisma/client';
import { getFechaHoyLima } from '@/lib/utils';
import { autoEnsureSchema } from './cache';
import { buildColumnasPlanilla, buildPeriodosVentana, shiftPeriodo } from './planilla-columns';
import {
  buildFilasCostosFijos,
  buildFilasGastos,
  buildFilasPrestamos,
  calcularDeudaGlobalUsuario,
} from './planilla-rows';
import { calcularTotalesYSecciones } from './planilla-totals';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaResponse,
} from './planilla-types';

export { shiftPeriodo };

export async function getPlanillaFinanciera(params: {
  usuario: any;
  inicio?: string | null;
  meses?: number;
  agruparPor?: AgrupacionPlanilla;
  estado?: FiltroEstadoPlanilla;
  medio?: string | null;
  busqueda?: string | null;
}): Promise<PlanillaResponse> {
  await autoEnsureSchema();

  const { usuario } = params;
  const uId: string = usuario.id;
  const fechaHoy = getFechaHoyLima();
  const currentPeriodo = fechaHoy.periodo;
  const meses = params.meses === 6 || params.meses === 12 ? params.meses : 3;
  const agruparPor: AgrupacionPlanilla =
    params.agruparPor === 'CATEGORIA' ? 'CATEGORIA' : 'CLASIFICACION';
  const estadoFiltro: FiltroEstadoPlanilla =
    params.estado === 'PENDIENTE' || params.estado === 'PAGADO' || params.estado === 'ADELANTADO'
      ? params.estado
      : 'TODOS';
  const medioFiltro = params.medio?.trim() || 'TODOS';
  const busquedaFiltro = params.busqueda?.trim() || '';

  const inicio =
    params.inicio && /^\d{4}-\d{2}$/.test(params.inicio)
      ? params.inicio
      : currentPeriodo;

  const periodos = buildPeriodosVentana(inicio, meses);
  const tcGlobal = Number(usuario.tipoCambioUSD || 4.0);
  const sueldoBase = Number(usuario.sueldoBaseMensual || 0);
  const diaPagoSueldo = Number(usuario.diaPagoSueldo || 30);

  // Consultas optimizadas en paralelo (sin queries muertas de minPeriodo y préstamos filtrados en SQL)
  const [
    ingresosDb,
    ultimoSueldoDb,
    costosFijosDb,
    prestamosDb,
    gastosDb,
    tarjetasDb,
    totalDeudaGlobal,
  ] = await Promise.all([
    prisma.ingresoMes.findMany({
      where: { usuarioId: uId, periodo: { in: periodos } },
      orderBy: [{ periodo: 'asc' }, { fechaEsperada: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.ingresoMes.findFirst({
      where: { usuarioId: uId, tipo: TipoIngreso.SUELDO },
      orderBy: { periodo: 'desc' },
      select: { monto: true },
    }),
    prisma.costoFijo.findMany({
      where: { activo: true, usuarioId: uId },
      include: {
        categoria: true,
        tarjeta: true,
        registrosMes: {
          where: { periodo: { in: periodos } },
          include: { categoria: true, tarjeta: true },
        },
      },
      orderBy: [{ orden: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.prestamo.findMany({
      where: {
        activo: true,
        usuarioId: uId,
        cuotas: { some: { periodo: { in: periodos } } },
      },
      include: {
        cuotas: { orderBy: { numeroCuota: 'asc' } },
      },
      orderBy: [{ orden: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.gasto.findMany({
      where: { usuarioId: uId, periodoPago: { in: periodos } },
      include: { categoria: true, tarjeta: true },
      orderBy: [{ orden: 'asc' }, { fechaGasto: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.tarjetaCredito.findMany({
      where: { activa: true, usuarioId: uId },
      orderBy: { nombre: 'asc' },
    }),
    calcularDeudaGlobalUsuario(uId, tcGlobal),
  ]);

  const montoSueldoProyectado = ultimoSueldoDb ? Number(ultimoSueldoDb.monto) : sueldoBase;

  const { columnas, colMap, ingresosPorPeriodo, resolverColumnaId } = buildColumnasPlanilla({
    periodos,
    ingresosDb,
    currentPeriodo,
    diaPagoSueldo,
    montoSueldoProyectado,
  });

  const filasFijos = buildFilasCostosFijos({ costosFijosDb, periodos, tcGlobal, resolverColumnaId });
  const filasPrestamos = buildFilasPrestamos({ prestamosDb, periodos, tcGlobal, resolverColumnaId });
  const filasGastos = await buildFilasGastos({
    usuarioId: uId,
    gastosDb,
    tcGlobal,
    resolverColumnaId,
  });

  const filas = [...filasFijos, ...filasPrestamos, ...filasGastos];

  const calculos = calcularTotalesYSecciones({
    filas,
    columnas,
    colMap,
    ingresosPorPeriodo,
    agruparPor,
    estadoFiltro,
    medioFiltro,
    busquedaFiltro,
    totalDeudaGlobal,
    fechaHoy,
    inicio,
  });

  return {
    inicio,
    meses,
    agruparPor,
    estadoFiltro,
    medioFiltro,
    busquedaFiltro,
    hayFiltrosActivos: calculos.hayFiltrosActivos,
    conteoPorEstado: calculos.conteoPorEstado,
    periodoActual: currentPeriodo,
    moneda: usuario.monedaSimbolo || 'S/',
    tipoCambioUSD: tcGlobal,
    sueldoBaseMensual: sueldoBase,
    columnas: calculos.columnas,
    secciones: calculos.secciones,
    totalesFiltradosPorColumna: calculos.totalesFiltradosPorColumna,
    totalDeudaFiltrada: calculos.totalDeudaFiltrada,
    ingresosPorPeriodo,
    tarjetas: tarjetasDb.map((t) => ({
      id: t.id,
      nombre: t.nombre,
      banco: t.banco,
      color: t.color,
      ultimosCuatro: t.ultimosCuatro,
      diaCorte: t.diaCorte,
      diaPago: t.diaPago,
    })),
    mediosPagoDisponibles: calculos.mediosPagoDisponibles,
    resumenVentana: calculos.resumenVentana,
  };
}
