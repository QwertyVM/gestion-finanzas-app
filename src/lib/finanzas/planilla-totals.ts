import type { FechaHoyParts } from '@/lib/utils';
import { obtenerColorCategoriaBackend } from './clasificacion';
import type {
  AgrupacionPlanilla,
  EstadoPagoColumna,
  FiltroEstadoPlanilla,
  PlanillaCelda,
  PlanillaColumna,
  PlanillaConteoEstados,
  PlanillaFila,
  PlanillaIngresoPeriodo,
  PlanillaSeccion,
} from './planilla-types';

// Días iniciales del mes siguiente considerados todavía "a plazo" para liquidar el mes anterior
const DIAS_GRACIA_MES_SIGUIENTE = 5;

function esFechaEsperadaAnteriorAHoy(fechaIso: string, fechaHoy: FechaHoyParts): boolean {
  const d = new Date(fechaIso);
  if (Number.isNaN(d.getTime())) return false;
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  if (y !== fechaHoy.year) return y < fechaHoy.year;
  if (m !== fechaHoy.month) return m < fechaHoy.month;
  return day < fechaHoy.day;
}

function evaluarEstadoPagoColumna(
  col: PlanillaColumna,
  fechaHoy: FechaHoyParts
): { estadoPago: EstadoPagoColumna; estadoPagoLabel: string; estadoPagoDetalle: string } {
  if (col.itemsTotal > 0 && col.itemsPendientes === 0) {
    return {
      estadoPago: 'PAGADO',
      estadoPagoLabel: 'Pagado',
      estadoPagoDetalle: `Mes liquidado (${col.itemsPagados}/${col.itemsTotal} compromisos cubiertos)`,
    };
  }

  if (col.itemsTotal === 0) {
    return {
      estadoPago: 'PROXIMO',
      estadoPagoLabel: 'Sin cuotas',
      estadoPagoDetalle: 'Sin compromisos registrados en esta columna',
    };
  }

  const [colYear, colMonth] = col.periodo.split('-').map(Number);
  const mesesDiferencia = (fechaHoy.year - colYear) * 12 + (fechaHoy.month - colMonth);

  if (mesesDiferencia < 0) {
    return {
      estadoPago: 'PROXIMO',
      estadoPagoLabel: 'Próximo',
      estadoPagoDetalle: `Aún no corresponde pagar este mes (${col.itemsPendientes} pendientes programados)`,
    };
  }

  if (mesesDiferencia === 0) {
    return {
      estadoPago: 'EN_PLAZO',
      estadoPagoLabel: 'En plazo',
      estadoPagoDetalle: `Mes en curso · ${col.itemsPendientes} de ${col.itemsTotal} pendientes (plazo hasta el día ${DIAS_GRACIA_MES_SIGUIENTE} del mes próximo)`,
    };
  }

  if (mesesDiferencia === 1 && fechaHoy.day <= DIAS_GRACIA_MES_SIGUIENTE) {
    return {
      estadoPago: 'EN_PLAZO',
      estadoPagoLabel: 'En plazo',
      estadoPagoDetalle: `En plazo de pago (hasta el día ${DIAS_GRACIA_MES_SIGUIENTE}) · ${col.itemsPendientes} de ${col.itemsTotal} pendientes`,
    };
  }

  return {
    estadoPago: 'ATRASADO',
    estadoPagoLabel: 'Atrasado',
    estadoPagoDetalle: `Plazo vencido · ${col.itemsPendientes} de ${col.itemsTotal} compromisos aún pendientes`,
  };
}

const ORDEN_CLASIFICACIONES: Array<{
  id: 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';
  titulo: string;
  colorHex: string;
}> = [
  { id: 'FIJO', titulo: 'Costos Fijos', colorHex: '#0284c7' },
  { id: 'PRESTAMO', titulo: 'Préstamos Bancarios', colorHex: '#7c3aed' },
  { id: 'CUOTA', titulo: 'Compras en Cuotas', colorHex: '#4f46e5' },
  { id: 'VARIABLE', titulo: 'Gastos Variables', colorHex: '#0d9488' },
];

export interface TotalesYSeccionesResult {
  columnas: PlanillaColumna[];
  conteoPorEstado: PlanillaConteoEstados;
  secciones: PlanillaSeccion[];
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaFiltrada: number;
  mediosPagoDisponibles: string[];
  hayFiltrosActivos: boolean;
  resumenVentana: {
    totalIngresos: number;
    totalEgresos: number;
    totalEgresoEfectivo: number;
    totalPagado: number;
    totalPendiente: number;
    totalAdelantado: number;
    totalResto: number;
    porcentajeAhorro: number;
    totalDeudaPendiente: number;
    totalDeudaGlobal: number;
    totalFilas: number;
  };
}

export function calcularTotalesYSecciones(params: {
  filas: PlanillaFila[];
  columnas: PlanillaColumna[];
  colMap: Map<string, PlanillaColumna>;
  ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]>;
  agruparPor: AgrupacionPlanilla;
  estadoFiltro: FiltroEstadoPlanilla;
  medioFiltro: string;
  busquedaFiltro: string;
  totalDeudaGlobal: number;
  fechaHoy: FechaHoyParts;
  inicio: string;
}): TotalesYSeccionesResult {
  const {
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
  } = params;

  for (const fila of filas) {
    for (const [colId, celda] of Object.entries(fila.celdas)) {
      const col = colMap.get(colId);
      if (!col) continue;
      col.itemsTotal++;
      col.totalEgresos = Number((col.totalEgresos + celda.monto).toFixed(2));
      if (celda.estado === 'PAGADO') {
        col.itemsPagados++;
        col.totalPagado = Number((col.totalPagado + celda.monto).toFixed(2));
      } else if (celda.estado === 'ADELANTADO') {
        col.itemsPagados++;
        col.totalAdelantado = Number((col.totalAdelantado + celda.monto).toFixed(2));
      } else {
        col.itemsPendientes++;
        col.totalPendiente = Number((col.totalPendiente + celda.monto).toFixed(2));
      }
    }
  }

  // Regla fundamental: ADELANTADO nunca resta al Resto Libre
  for (const col of columnas) {
    const egresoEfectivo = Number(Math.max(0, col.totalEgresos - col.totalAdelantado).toFixed(2));
    col.egresoEfectivo = egresoEfectivo;
    col.resto = Number((col.ingresoMonto - egresoEfectivo).toFixed(2));
    col.porcentajeLibre =
      col.ingresoMonto > 0 ? Number(((col.resto / col.ingresoMonto) * 100).toFixed(1)) : 0;

    const estadoEval = evaluarEstadoPagoColumna(col, fechaHoy);
    col.estadoPago = estadoEval.estadoPago;
    col.estadoPagoLabel = estadoEval.estadoPagoLabel;
    col.estadoPagoDetalle = estadoEval.estadoPagoDetalle;

    if (col.ingresoId && ingresosPorPeriodo[col.periodo]) {
      const ingRef = ingresosPorPeriodo[col.periodo].find((i) => i.id === col.ingresoId);
      if (ingRef) {
        ingRef.totalGastosAsignados = col.totalEgresos;
        ingRef.disponible = col.resto;
      }
    }
  }

  // Si la ventana arranca en el mes actual, omitir columnas extraordinarias anteriores a hoy
  // que ya están liquidadas (sin pendientes) para que el foco inicial sea el periodo actual (ej. DIC 26 tras pagar GRATI del 15).
  // Al navegar hacia atrás (mes anterior), esas columnas siguen visibles en su posición cronológica.
  const columnasOmitidasIds = new Set<string>();
  if (inicio === fechaHoy.periodo) {
    const colsMesActual = columnas.filter((c) => c.periodo === fechaHoy.periodo);
    if (colsMesActual.length > 1) {
      let restantesEnMesActual = colsMesActual.length;
      for (const col of colsMesActual) {
        if (restantesEnMesActual <= 1) break;
        const esExtraPasadaYSinPendientes =
          col.tipoIngreso !== 'SUELDO' &&
          col.itemsPendientes === 0 &&
          esFechaEsperadaAnteriorAHoy(col.fechaEsperada, fechaHoy);
        if (esExtraPasadaYSinPendientes) {
          columnasOmitidasIds.add(col.id);
          restantesEnMesActual--;
        } else {
          break;
        }
      }
    }
  }

  const columnasActivas =
    columnasOmitidasIds.size > 0
      ? columnas.filter((c) => !columnasOmitidasIds.has(c.id))
      : columnas;

  const filasActivas: PlanillaFila[] =
    columnasOmitidasIds.size > 0
      ? filas
          .map((fila) => {
            const celdasRestantes: Record<string, PlanillaCelda> = {};
            for (const [colId, celda] of Object.entries(fila.celdas)) {
              if (!columnasOmitidasIds.has(colId)) {
                celdasRestantes[colId] = celda;
              }
            }
            return { ...fila, celdas: celdasRestantes };
          })
          .filter((fila) => Object.keys(fila.celdas).length > 0)
      : filas;

  const conteoPorEstado: PlanillaConteoEstados = {
    todos: 0,
    pendiente: 0,
    pagado: 0,
    adelantado: 0,
  };
  for (const fila of filasActivas) {
    for (const celda of Object.values(fila.celdas)) {
      conteoPorEstado.todos++;
      if (celda.estado === 'PAGADO') conteoPorEstado.pagado++;
      else if (celda.estado === 'ADELANTADO') conteoPorEstado.adelantado++;
      else conteoPorEstado.pendiente++;
    }
  }

  // Medios de pago disponibles sobre la ventana activa (sin filtrar por medio)
  const mediosSet = new Set<string>();
  for (const f of filasActivas) mediosSet.add(f.medioPagoLabel);
  const mediosPagoDisponibles = Array.from(mediosSet).sort();

  // Aplicar filtros en backend (estado + medio + búsqueda)
  const q = busquedaFiltro.trim().toLowerCase();
  const hayFiltrosActivos =
    estadoFiltro !== 'TODOS' || medioFiltro !== 'TODOS' || q.length > 0;

  const filasVisibles: PlanillaFila[] = filasActivas
    .filter((f) => {
      if (medioFiltro !== 'TODOS' && f.medioPagoLabel !== medioFiltro) return false;
      if (q) {
        const match =
          f.concepto.toLowerCase().includes(q) ||
          f.medioPagoLabel.toLowerCase().includes(q) ||
          (f.categoria || '').toLowerCase().includes(q) ||
          (f.tag || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .map((fila) => {
      if (estadoFiltro === 'TODOS') return fila;
      const celdasFiltradas: Record<string, PlanillaCelda> = {};
      for (const [colId, celda] of Object.entries(fila.celdas)) {
        if (celda.estado === estadoFiltro) {
          celdasFiltradas[colId] = celda;
        }
      }
      return { ...fila, celdas: celdasFiltradas };
    })
    .filter((fila) => Object.keys(fila.celdas).length > 0);

  const calcularSubtotales = (filasGrupo: PlanillaFila[]): Record<string, number> => {
    const subtotales: Record<string, number> = {};
    for (const col of columnasActivas) {
      let sum = 0;
      for (const f of filasGrupo) {
        if (f.celdas[col.id]) sum += f.celdas[col.id].monto;
      }
      subtotales[col.id] = Number(sum.toFixed(2));
    }
    return subtotales;
  };

  const calcularDeudaSeccion = (filasGrupo: PlanillaFila[]): number => {
    const sum = filasGrupo.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0);
    return Number(sum.toFixed(2));
  };

  const secciones: PlanillaSeccion[] = [];

  if (agruparPor === 'CLASIFICACION') {
    for (const def of ORDEN_CLASIFICACIONES) {
      const filasGrupo = filasVisibles.filter((f) => f.clasificacion === def.id);
      if (filasGrupo.length === 0) continue;
      secciones.push({
        id: def.id,
        titulo: def.titulo,
        colorHex: def.colorHex,
        filas: filasGrupo,
        subtotalesPorColumna: calcularSubtotales(filasGrupo),
        deudaRestanteTotal: calcularDeudaSeccion(filasGrupo),
      });
    }
  } else {
    const gruposMap = new Map<string, PlanillaFila[]>();
    for (const fila of filasVisibles) {
      const key = (fila.tag || fila.categoria || 'General').trim();
      const arr = gruposMap.get(key) || [];
      arr.push(fila);
      gruposMap.set(key, arr);
    }

    const keysOrdenadas = Array.from(gruposMap.keys()).sort((a, b) => a.localeCompare(b, 'es'));
    for (const key of keysOrdenadas) {
      const filasGrupo = gruposMap.get(key) || [];
      const meta = obtenerColorCategoriaBackend(key);
      secciones.push({
        id: `cat-${key.toLowerCase().replace(/\s+/g, '-')}`,
        titulo: key,
        colorHex: meta.color,
        filas: filasGrupo,
        subtotalesPorColumna: calcularSubtotales(filasGrupo),
        deudaRestanteTotal: calcularDeudaSeccion(filasGrupo),
      });
    }
  }

  const totalesFiltradosPorColumna: Record<string, number> = {};
  for (const col of columnasActivas) {
    let sum = 0;
    for (const sec of secciones) {
      sum += sec.subtotalesPorColumna[col.id] || 0;
    }
    totalesFiltradosPorColumna[col.id] = Number(sum.toFixed(2));
  }

  const totalDeudaFiltrada = Number(
    secciones.reduce((acc, s) => acc + (s.deudaRestanteTotal || 0), 0).toFixed(2)
  );

  const totalIngresos = Number(columnasActivas.reduce((s, c) => s + c.ingresoMonto, 0).toFixed(2));
  const totalEgresos = Number(columnasActivas.reduce((s, c) => s + c.totalEgresos, 0).toFixed(2));
  const totalEgresoEfectivo = Number(columnasActivas.reduce((s, c) => s + c.egresoEfectivo, 0).toFixed(2));
  const totalPagado = Number(columnasActivas.reduce((s, c) => s + c.totalPagado, 0).toFixed(2));
  const totalPendiente = Number(columnasActivas.reduce((s, c) => s + c.totalPendiente, 0).toFixed(2));
  const totalAdelantado = Number(columnasActivas.reduce((s, c) => s + c.totalAdelantado, 0).toFixed(2));
  const totalResto = Number(columnasActivas.reduce((s, c) => s + c.resto, 0).toFixed(2));
  const porcentajeAhorro =
    totalIngresos > 0 ? Number(((totalResto / totalIngresos) * 100).toFixed(1)) : 0;
  const totalDeudaPendiente = Number(
    filasActivas.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0).toFixed(2)
  );

  return {
    columnas: columnasActivas,
    conteoPorEstado,
    secciones,
    totalesFiltradosPorColumna,
    totalDeudaFiltrada,
    mediosPagoDisponibles,
    hayFiltrosActivos,
    resumenVentana: {
      totalIngresos,
      totalEgresos,
      totalEgresoEfectivo,
      totalPagado,
      totalPendiente,
      totalAdelantado,
      totalResto,
      porcentajeAhorro,
      totalDeudaPendiente,
      totalDeudaGlobal,
      totalFilas: filasVisibles.length,
    },
  };
}
