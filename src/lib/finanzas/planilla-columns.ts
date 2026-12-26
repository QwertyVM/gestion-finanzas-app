import { TipoIngreso } from '@prisma/client';
import { NOMBRES_MESES } from '@/lib/utils';
import type { PlanillaColumna, PlanillaIngresoPeriodo } from './planilla-types';

const MESES_CORTOS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SET', 'OCT', 'NOV', 'DIC'];

export function shiftPeriodo(periodo: string, deltaMeses: number): string {
  const [y, m] = periodo.split('-').map(Number);
  const d = new Date(y, (m - 1) + deltaMeses, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function buildPeriodosVentana(inicio: string, cantidadMeses: number): string[] {
  const periodos: string[] = [];
  for (let i = 0; i < cantidadMeses; i++) {
    periodos.push(shiftPeriodo(inicio, i));
  }
  return periodos;
}

function buildLabelColumna(
  periodo: string,
  tipo: TipoIngreso,
  concepto: string,
  cruzaAnios: boolean,
  totalTipoEnVentana: number
): string {
  const [yStr, mStr] = periodo.split('-');
  const mesIdx = Math.max(0, Math.min(11, parseInt(mStr, 10) - 1));
  const mesFull = (NOMBRES_MESES[mesIdx] || mStr).toUpperCase();
  const mesCorto = MESES_CORTOS[mesIdx] || mStr;
  const anioCorto = yStr.slice(-2);

  if (tipo === 'SUELDO') {
    return cruzaAnios ? `${mesCorto} ${anioCorto}` : mesFull;
  }
  if (tipo === 'GRATIFICACION') {
    return totalTipoEnVentana > 1 ? `GRATI ${mesCorto}` : 'GRATI';
  }
  if (tipo === 'UTILIDADES') {
    return totalTipoEnVentana > 1 ? `UTIL. ${anioCorto}` : 'UTILIDADES';
  }
  const limpio = concepto.trim().toUpperCase();
  return limpio.length > 13 ? `${limpio.slice(0, 12)}…` : limpio || 'EXTRA';
}

function formatSublabelFecha(fechaIso: string, periodo: string, tipo: TipoIngreso): string {
  const [yStr, mStr] = periodo.split('-');
  const mesIdx = Math.max(0, Math.min(11, parseInt(mStr, 10) - 1));
  const mesCorto = MESES_CORTOS[mesIdx] || mStr;
  if (tipo === 'SUELDO') {
    return `${mesCorto} ${yStr}`;
  }
  const d = new Date(fechaIso);
  if (!Number.isNaN(d.getTime())) {
    const dia = String(d.getUTCDate()).padStart(2, '0');
    return `${dia} ${mesCorto}`;
  }
  return `${mesCorto} ${yStr}`;
}

export interface IngresoDbItem {
  id: string;
  periodo: string;
  tipo: TipoIngreso;
  concepto: string;
  monto: unknown;
  fechaEsperada: Date;
  recibido: boolean;
}

export interface ColumnasBuildResult {
  columnas: PlanillaColumna[];
  colMap: Map<string, PlanillaColumna>;
  ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]>;
  resolverColumnaId: (periodo: string, ingresoId?: string | null) => string;
}

export function buildColumnasPlanilla(params: {
  periodos: string[];
  ingresosDb: IngresoDbItem[];
  currentPeriodo: string;
  diaPagoSueldo: number;
  montoSueldoProyectado: number;
}): ColumnasBuildResult {
  const { periodos, ingresosDb, currentPeriodo, diaPagoSueldo, montoSueldoProyectado } = params;
  const aniosUnicos = new Set(periodos.map((p) => p.split('-')[0]));
  const cruzaAnios = aniosUnicos.size > 1;
  const countGrati = ingresosDb.filter((i) => i.tipo === 'GRATIFICACION').length;
  const countUtil = ingresosDb.filter((i) => i.tipo === 'UTILIDADES').length;

  const columnas: PlanillaColumna[] = [];
  const colPrincipalPorPeriodo = new Map<string, string>();
  const colPorIngresoId = new Map<string, PlanillaColumna>();
  const ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]> = {};

  for (const p of periodos) {
    const ingsPeriodo = ingresosDb.filter((i) => i.periodo === p);
    const tieneSueldo = ingsPeriodo.some((i) => i.tipo === TipoIngreso.SUELDO);
    const colsMes: PlanillaColumna[] = [];

    for (const ing of ingsPeriodo) {
      const colId = `ing-${ing.id}`;
      const fechaIso = ing.fechaEsperada.toISOString();
      const totalTipo =
        ing.tipo === 'GRATIFICACION'
          ? countGrati
          : ing.tipo === 'UTILIDADES'
          ? countUtil
          : 1;
      const monto = Number(ing.monto);
      const col: PlanillaColumna = {
        id: colId,
        periodo: p,
        ingresoId: ing.id,
        esVirtual: false,
        tipoIngreso: ing.tipo,
        conceptoIngreso: ing.concepto,
        label: buildLabelColumna(p, ing.tipo, ing.concepto, cruzaAnios, totalTipo),
        sublabel: formatSublabelFecha(fechaIso, p, ing.tipo),
        fechaEsperada: fechaIso,
        recibido: ing.recibido,
        esPeriodoActual: p === currentPeriodo && ing.tipo === 'SUELDO',
        estadoPago: 'PROXIMO',
        estadoPagoLabel: 'Próximo',
        estadoPagoDetalle: '',
        itemsTotal: 0,
        itemsPagados: 0,
        itemsPendientes: 0,
        ingresoMonto: monto,
        totalEgresos: 0,
        egresoEfectivo: 0,
        totalPagado: 0,
        totalPendiente: 0,
        totalAdelantado: 0,
        resto: monto,
        porcentajeLibre: monto > 0 ? 100 : 0,
      };
      colsMes.push(col);
      colPorIngresoId.set(ing.id, col);
    }

    if (!tieneSueldo) {
      const [yr, mn] = p.split('-').map(Number);
      const maxDia = new Date(yr, mn, 0).getDate();
      const diaEfectivo = Math.min(diaPagoSueldo, maxDia);
      const fechaVirtual = new Date(Date.UTC(yr, mn - 1, diaEfectivo, 12, 0, 0)).toISOString();
      const esProyectable = p >= currentPeriodo && montoSueldoProyectado > 0;
      const montoVirtual = esProyectable ? montoSueldoProyectado : 0;

      colsMes.push({
        id: `virtual-sueldo-${p}`,
        periodo: p,
        ingresoId: null,
        esVirtual: true,
        tipoIngreso: 'SUELDO',
        conceptoIngreso: 'Sueldo Proyectado',
        label: buildLabelColumna(p, 'SUELDO', 'Sueldo', cruzaAnios, 1),
        sublabel: formatSublabelFecha(fechaVirtual, p, 'SUELDO'),
        fechaEsperada: fechaVirtual,
        recibido: false,
        esPeriodoActual: p === currentPeriodo,
        estadoPago: 'PROXIMO',
        estadoPagoLabel: 'Próximo',
        estadoPagoDetalle: '',
        itemsTotal: 0,
        itemsPagados: 0,
        itemsPendientes: 0,
        ingresoMonto: montoVirtual,
        totalEgresos: 0,
        egresoEfectivo: 0,
        totalPagado: 0,
        totalPendiente: 0,
        totalAdelantado: 0,
        resto: montoVirtual,
        porcentajeLibre: montoVirtual > 0 ? 100 : 0,
      });
    }

    colsMes.sort((a, b) => new Date(a.fechaEsperada).getTime() - new Date(b.fechaEsperada).getTime());

    const principal = colsMes.find((c) => c.tipoIngreso === 'SUELDO') || colsMes[0];
    colPrincipalPorPeriodo.set(p, principal.id);
    columnas.push(...colsMes);

    ingresosPorPeriodo[p] = colsMes
      .filter((c) => !c.esVirtual && c.ingresoId)
      .map((c) => ({
        id: c.ingresoId!,
        periodo: p,
        tipo: c.tipoIngreso,
        concepto: c.conceptoIngreso,
        monto: c.ingresoMonto,
        fechaEsperada: c.fechaEsperada,
        recibido: c.recibido,
        columnaId: c.id,
        labelColumna: c.label,
        totalGastosAsignados: 0,
        disponible: c.ingresoMonto,
      }));
  }

  const colMap = new Map(columnas.map((c) => [c.id, c]));

  const resolverColumnaId = (periodo: string, ingresoId?: string | null): string => {
    if (ingresoId) {
      const colIng = colPorIngresoId.get(ingresoId);
      if (colIng && colIng.periodo === periodo) {
        return colIng.id;
      }
    }
    return colPrincipalPorPeriodo.get(periodo) || columnas[0].id;
  };

  return { columnas, colMap, ingresosPorPeriodo, resolverColumnaId };
}
