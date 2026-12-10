import prisma from '@/lib/prisma';
import { EstadoPago, MetodoPago, TipoIngreso } from '@prisma/client';
import { getCurrentPeriodo, limpiarConceptoCuota, NOMBRES_MESES } from '@/lib/utils';
import { clasificarItemBackend, obtenerColorCategoriaBackend } from './clasificacion';
import { autoEnsureSchema } from './cache';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaCelda,
  PlanillaColumna,
  PlanillaConteoEstados,
  PlanillaDeudaRestante,
  PlanillaFila,
  PlanillaIngresoPeriodo,
  PlanillaResponse,
  PlanillaSeccion,
} from './planilla-types';

const MESES_CORTOS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SET', 'OCT', 'NOV', 'DIC'];

export function shiftPeriodo(periodo: string, deltaMeses: number): string {
  const [y, m] = periodo.split('-').map(Number);
  const d = new Date(y, (m - 1) + deltaMeses, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function buildPeriodosVentana(inicio: string, cantidadMeses: number): string[] {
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

function parseUsdFallback(
  monedaOriginal: string | null | undefined,
  montoOriginal: number | null | undefined,
  notas: string | null | undefined,
  concepto: string
): { moneda: 'PEN' | 'USD'; montoUSD: number | null } {
  let moneda: 'PEN' | 'USD' = monedaOriginal === 'USD' ? 'USD' : 'PEN';
  let montoUSD = montoOriginal && montoOriginal > 0 ? Number(montoOriginal) : null;

  if (moneda !== 'USD') {
    if (notas && notas.includes('USD: $')) {
      const m = notas.match(/USD:\s*\$([0-9]+(?:\.[0-9]+)?)/);
      if (m) {
        moneda = 'USD';
        montoUSD = parseFloat(m[1]);
      }
    } else {
      const m = concepto.match(/\$([0-9]+(?:\.[0-9]+)?)/);
      if (m) {
        moneda = 'USD';
        montoUSD = parseFloat(m[1]);
      }
    }
  }
  if (moneda === 'PEN') montoUSD = null;
  return { moneda, montoUSD };
}

function formatMedioPago(
  metodoPago: MetodoPago | string | null | undefined,
  tarjeta: { banco?: string | null; nombre?: string | null; color?: string | null } | null | undefined
): { label: string; sublabel: string | null; color: string | null; esTarjeta: boolean } {
  if (metodoPago === MetodoPago.TARJETA_CREDITO && tarjeta) {
    const banco = (tarjeta.banco || tarjeta.nombre || 'TARJETA').trim().toUpperCase();
    return {
      label: banco,
      sublabel: tarjeta.nombre || null,
      color: tarjeta.color || '#0a2540',
      esTarjeta: true,
    };
  }
  if (metodoPago === MetodoPago.TRANSFERENCIA) {
    return { label: 'TRANSF.', sublabel: 'Transferencia', color: null, esTarjeta: false };
  }
  return { label: 'EFECTIVO', sublabel: 'Efectivo / Débito', color: null, esTarjeta: false };
}

const ORDEN_CLASIFICACIONES: Array<{
  id: 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';
  titulo: string;
  subtitulo: string;
  colorHex: string;
}> = [
  { id: 'FIJO', titulo: 'Costos Fijos', subtitulo: 'Servicios, vivienda y suscripciones recurrentes', colorHex: '#0284c7' },
  { id: 'PRESTAMO', titulo: 'Préstamos Bancarios', subtitulo: 'Cuotas de préstamos personales, vehiculares y otros', colorHex: '#7c3aed' },
  { id: 'CUOTA', titulo: 'Compras en Cuotas', subtitulo: 'Consumos financiados con tarjeta de crédito', colorHex: '#4f46e5' },
  { id: 'VARIABLE', titulo: 'Gastos Variables', subtitulo: 'Compras directas y gastos corrientes del mes', colorHex: '#0d9488' },
];

export async function getPlanillaFinanciera(params: {
  usuario: any;
  inicio?: string | null;
  meses?: number;
  agruparPor?: AgrupacionPlanilla;
  estado?: FiltroEstadoPlanilla;
}): Promise<PlanillaResponse> {
  await autoEnsureSchema();

  const { usuario } = params;
  const uId: string = usuario.id;
  const currentPeriodo = getCurrentPeriodo();
  const meses = params.meses === 6 || params.meses === 12 ? params.meses : 3;
  const agruparPor: AgrupacionPlanilla =
    params.agruparPor === 'CATEGORIA' ? 'CATEGORIA' : 'CLASIFICACION';
  const estadoFiltro: FiltroEstadoPlanilla =
    params.estado === 'PENDIENTE' || params.estado === 'PAGADO' || params.estado === 'ADELANTADO'
      ? params.estado
      : 'TODOS';

  const inicio =
    params.inicio && /^\d{4}-\d{2}$/.test(params.inicio)
      ? params.inicio
      : shiftPeriodo(currentPeriodo, -1);

  const periodos = buildPeriodosVentana(inicio, meses);
  const aniosUnicos = new Set(periodos.map((p) => p.split('-')[0]));
  const cruzaAnios = aniosUnicos.size > 1;
  const tcGlobal = Number(usuario.tipoCambioUSD || 4.0);
  const sueldoBase = Number(usuario.sueldoBaseMensual || 0);
  const diaPagoSueldo = Number(usuario.diaPagoSueldo || 30);

  // Consultas en paralelo
  const [
    ingresosDb,
    ultimoSueldoDb,
    costosFijosDb,
    prestamosDb,
    gastosDb,
    tarjetasDb,
    minIngreso,
    minGasto,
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
          include: {
            categoria: true,
            tarjeta: true,
            ingreso: { select: { id: true, concepto: true, tipo: true } },
          },
        },
      },
      orderBy: [{ orden: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.prestamo.findMany({
      where: { activo: true, usuarioId: uId },
      include: {
        cuotas: {
          include: {
            ingreso: { select: { id: true, concepto: true, tipo: true } },
          },
          orderBy: { numeroCuota: 'asc' },
        },
      },
      orderBy: [{ orden: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.gasto.findMany({
      where: { usuarioId: uId, periodoPago: { in: periodos } },
      include: {
        categoria: true,
        tarjeta: true,
        ingreso: { select: { id: true, concepto: true, tipo: true } },
      },
      orderBy: [{ orden: 'asc' }, { fechaGasto: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.tarjetaCredito.findMany({
      where: { activa: true, usuarioId: uId },
      orderBy: { nombre: 'asc' },
    }),
    prisma.ingresoMes.findFirst({
      where: { usuarioId: uId },
      orderBy: { periodo: 'asc' },
      select: { periodo: true },
    }),
    prisma.gasto.findFirst({
      where: { usuarioId: uId },
      orderBy: { periodoPago: 'asc' },
      select: { periodoPago: true },
    }),
  ]);

  const minCandidatos = [minIngreso?.periodo, minGasto?.periodoPago].filter(Boolean) as string[];
  const minPeriodo = minCandidatos.length > 0 ? minCandidatos.sort()[0] : '2026-10';
  const montoSueldoProyectado = ultimoSueldoDb ? Number(ultimoSueldoDb.monto) : sueldoBase;

  // Contar repeticiones de GRATIFICACION / UTILIDADES en la ventana para etiquetas claras
  const countGrati = ingresosDb.filter((i) => i.tipo === 'GRATIFICACION').length;
  const countUtil = ingresosDb.filter((i) => i.tipo === 'UTILIDADES').length;

  // 1. Construir columnas cronológicas (separando GRATI / UTILIDADES / EXTRA)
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
        ingresoMonto: Number(ing.monto),
        totalEgresos: 0,
        egresoEfectivo: 0,
        totalPagado: 0,
        totalPendiente: 0,
        totalAdelantado: 0,
        resto: Number(ing.monto),
        porcentajeLibre: Number(ing.monto) > 0 ? 100 : 0,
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

    // Ordenar columnas del mes por fechaEsperada ascendente (ej: Grati 15 Dic antes de Sueldo 28 Dic)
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

  // 2. Construir filas consolidadas cross-period
  const filas: PlanillaFila[] = [];

  // 2A. Costos Fijos
  for (const cf of costosFijosDb) {
    const regPorPeriodo = new Map(cf.registrosMes.map((r) => [r.periodo, r]));
    const celdas: Record<string, PlanillaCelda> = {};
    let montoUsdRef: number | null = null;
    let monedaRow: 'PEN' | 'USD' = 'PEN';

    const regConTarjeta = cf.registrosMes.find(
      (r) => !r.excluido && r.metodoPago === MetodoPago.TARJETA_CREDITO && r.tarjeta
    );
    const mpBase =
      cf.metodoPago === MetodoPago.TARJETA_CREDITO && cf.tarjeta
        ? formatMedioPago(cf.metodoPago, cf.tarjeta)
        : regConTarjeta
        ? formatMedioPago(regConTarjeta.metodoPago, regConTarjeta.tarjeta)
        : formatMedioPago(cf.metodoPago, cf.tarjeta);
    const catBase = cf.categoria?.nombre || 'General';
    const catMetaBase = obtenerColorCategoriaBackend(catBase);

    for (const p of periodos) {
      if (cf.mesInicio && p < cf.mesInicio) continue;
      if (cf.mesFin && p > cf.mesFin) continue;
      const reg = regPorPeriodo.get(p);
      if (reg?.excluido) continue;

      const conceptoFinal = reg?.concepto?.trim() || cf.concepto;
      const tc = reg?.tipoCambio
        ? Number(reg.tipoCambio)
        : cf.tipoCambio
        ? Number(cf.tipoCambio)
        : tcGlobal;

      const { moneda, montoUSD } = parseUsdFallback(
        reg?.monedaOriginal || cf.monedaOriginal,
        reg?.montoOriginal !== null && reg?.montoOriginal !== undefined
          ? Number(reg.montoOriginal)
          : cf.montoOriginal !== null && cf.montoOriginal !== undefined
          ? Number(cf.montoOriginal)
          : null,
        reg?.notas,
        conceptoFinal
      );

      let montoNum = reg ? Number(reg.monto) : Number(cf.monto);
      if (moneda === 'USD' && montoUSD && montoUSD > 0) {
        montoNum = Number((montoUSD * tc).toFixed(2));
        monedaRow = 'USD';
        montoUsdRef = montoUSD;
      }

      const colId = resolverColumnaId(p, reg?.ingresoId);
      const colObj = colMap.get(colId);
      const estado = reg ? reg.estado : EstadoPago.PENDIENTE;
      const metodoPagoMes = reg?.metodoPago || cf.metodoPago;
      const tarjetaMes = metodoPagoMes === MetodoPago.TARJETA_CREDITO ? reg?.tarjeta || cf.tarjeta : null;
      const catNombreMes = reg?.categoria?.nombre || catBase;
      const catMetaMes = obtenerColorCategoriaBackend(catNombreMes);
      const tagMes = reg?.tag !== undefined && reg?.tag !== null ? reg.tag : cf.tag || null;

      celdas[colId] = {
        itemId: `fijo-${cf.id}`,
        dbId: cf.id,
        tipo: 'FIJO',
        periodo: p,
        columnaId: colId,
        ingresoId: reg?.ingresoId || null,
        monto: montoNum,
        monedaOriginal: moneda,
        montoOriginal: montoUSD,
        tipoCambio: tc,
        estado,
        cuotaActual: null,
        totalCuotas: null,
        notas: reg?.notas || null,
        detallePayload: {
          id: `fijo-${cf.id}`,
          dbId: cf.id,
          tipo: 'FIJO',
          clasificacion: 'FIJO',
          concepto: conceptoFinal,
          categoria: catNombreMes,
          categoriaId: reg?.categoriaId || cf.categoriaId || null,
          categoriaColor: reg?.categoria?.color || cf.categoria?.color || catMetaMes.color,
          categoriaIcono: reg?.categoria?.icono || cf.categoria?.icono || catMetaMes.icono,
          tag: tagMes,
          monto: montoNum,
          monedaOriginal: moneda,
          montoOriginal: montoUSD,
          tipoCambio: tc,
          periodoPago: p,
          diaVencimiento: cf.diaVencimiento,
          estado,
          fechaPagoReal: reg?.fechaPagoReal ? reg.fechaPagoReal.toISOString() : null,
          fechaRegistro: cf.createdAt.toISOString(),
          notas: reg?.notas || null,
          metodoPago: metodoPagoMes,
          tarjetaId: tarjetaMes?.id || null,
          tarjetaNombre: tarjetaMes?.nombre || null,
          tarjetaBanco: tarjetaMes?.banco || null,
          tarjetaColor: tarjetaMes?.color || null,
          tarjetaUltimosCuatro: tarjetaMes?.ultimosCuatro || null,
          mesInicio: cf.mesInicio,
          mesFin: cf.mesFin,
          ingresoId: reg?.ingresoId || null,
          ingresoConcepto: reg?.ingreso?.concepto || colObj?.conceptoIngreso || null,
          ingresoTipo: reg?.ingreso?.tipo || colObj?.tipoIngreso || null,
        },
      };
    }

    if (Object.keys(celdas).length > 0) {
      filas.push({
        rowKey: `fijo:${cf.id}`,
        tipo: 'FIJO',
        clasificacion: 'FIJO',
        medioPagoLabel: mpBase.label,
        medioPagoSublabel: mpBase.sublabel,
        medioPagoColor: mpBase.color,
        esTarjeta: mpBase.esTarjeta,
        concepto: cf.concepto,
        subtexto: cf.tag || catBase,
        categoria: catBase,
        categoriaId: cf.categoriaId || null,
        tag: cf.tag || null,
        monedaOriginal: monedaRow,
        montoUsdReferencia: montoUsdRef,
        deudaRestante: null,
        orden: cf.orden ?? 0,
        celdas,
      });
    }
  }

  // 2B. Préstamos Bancarios (calculando deuda restante real sobre todas sus cuotas pendientes)
  const periodosSet = new Set(periodos);

  for (const p of prestamosDb) {
    const cuotasVentana = p.cuotas.filter((c) => periodosSet.has(c.periodo));
    if (cuotasVentana.length === 0) continue;

    const celdas: Record<string, PlanillaCelda> = {};
    let montoUsdRef: number | null = null;
    let monedaRow: 'PEN' | 'USD' = 'PEN';
    const catNombre = 'Préstamos & Deudas';
    const catMeta = obtenerColorCategoriaBackend('20% Ahorro & Deuda');

    // Calcular deuda pendiente total sobre toda la vida del préstamo
    let deudaPrestamoMonto = 0;
    let deudaPrestamoCuotasPendientes = 0;
    for (const cAll of p.cuotas) {
      if (cAll.estado !== EstadoPago.PENDIENTE) continue;
      const tcAll = cAll.tipoCambio ? Number(cAll.tipoCambio) : p.tipoCambio ? Number(p.tipoCambio) : tcGlobal;
      const { moneda: monAll, montoUSD: usdAll } = parseUsdFallback(
        cAll.monedaOriginal || p.monedaOriginal,
        cAll.montoOriginal !== null && cAll.montoOriginal !== undefined
          ? Number(cAll.montoOriginal)
          : p.montoOriginal !== null && p.montoOriginal !== undefined
          ? Number(p.montoOriginal)
          : null,
        null,
        p.concepto
      );
      const montoAll =
        monAll === 'USD' && usdAll && usdAll > 0
          ? Number((usdAll * tcAll).toFixed(2))
          : Number(cAll.monto);
      deudaPrestamoMonto += montoAll;
      deudaPrestamoCuotasPendientes++;
    }

    for (const c of cuotasVentana) {
      const tc = c.tipoCambio ? Number(c.tipoCambio) : p.tipoCambio ? Number(p.tipoCambio) : tcGlobal;
      const { moneda, montoUSD } = parseUsdFallback(
        c.monedaOriginal || p.monedaOriginal,
        c.montoOriginal !== null && c.montoOriginal !== undefined
          ? Number(c.montoOriginal)
          : p.montoOriginal !== null && p.montoOriginal !== undefined
          ? Number(p.montoOriginal)
          : null,
        null,
        p.concepto
      );

      let montoNum = Number(c.monto);
      if (moneda === 'USD' && montoUSD && montoUSD > 0) {
        montoNum = Number((montoUSD * tc).toFixed(2));
        monedaRow = 'USD';
        montoUsdRef = montoUSD;
      }

      const colId = resolverColumnaId(c.periodo, c.ingresoId);
      const colObj = colMap.get(colId);

      celdas[colId] = {
        itemId: `prestamo-${c.id}`,
        dbId: c.id,
        tipo: 'PRESTAMO',
        periodo: c.periodo,
        columnaId: colId,
        ingresoId: c.ingresoId || null,
        monto: montoNum,
        monedaOriginal: moneda,
        montoOriginal: montoUSD,
        tipoCambio: tc,
        estado: c.estado,
        cuotaActual: c.numeroCuota,
        totalCuotas: p.cuotasTotales,
        notas: null,
        detallePayload: {
          id: `prestamo-${c.id}`,
          dbId: c.id,
          prestamoId: p.id,
          tipo: 'PRESTAMO',
          clasificacion: 'PRESTAMO',
          concepto: `${p.banco} - ${p.concepto}`,
          categoria: '20% Ahorro & Deuda',
          categoriaColor: catMeta.color,
          categoriaIcono: catMeta.icono,
          tag: p.concepto,
          monto: montoNum,
          monedaOriginal: moneda,
          montoOriginal: montoUSD,
          tipoCambio: tc,
          periodoPago: c.periodo,
          diaVencimiento: p.diaPago,
          estado: c.estado,
          fechaPagoReal: c.fechaPagoReal ? c.fechaPagoReal.toISOString() : null,
          fechaRegistro: p.createdAt.toISOString(),
          cuotaActual: c.numeroCuota,
          totalCuotas: p.cuotasTotales,
          cuotasTotales: p.cuotasTotales,
          banco: p.banco,
          montoTotal: Number(p.montoTotal),
          tasaInteresAnual: Number(p.tasaInteresAnual),
          ingresoId: c.ingresoId || null,
          ingresoConcepto: c.ingreso?.concepto || colObj?.conceptoIngreso || null,
          ingresoTipo: c.ingreso?.tipo || colObj?.tipoIngreso || null,
        },
      };
    }

    filas.push({
      rowKey: `prestamo:${p.id}`,
      tipo: 'PRESTAMO',
      clasificacion: 'PRESTAMO',
      medioPagoLabel: (p.banco || 'PRÉSTAMO').trim().toUpperCase(),
      medioPagoSublabel: `Préstamo bancario · ${p.banco}`,
      medioPagoColor: '#7c3aed',
      esTarjeta: false,
      concepto: p.cuotasTotales > 1 ? `${p.concepto} (${p.cuotasTotales} cuotas)` : p.concepto,
      subtexto: p.banco,
      categoria: catNombre,
      categoriaId: null,
      tag: 'Préstamos',
      monedaOriginal: monedaRow,
      montoUsdReferencia: montoUsdRef,
      deudaRestante: {
        montoRestante: Number(deudaPrestamoMonto.toFixed(2)),
        cuotasPendientes: deudaPrestamoCuotasPendientes,
        cuotasTotales: Math.max(p.cuotasTotales, p.cuotas.length),
      },
      orden: p.orden ?? 0,
      celdas,
    });
  }

  // 2C. Gastos (Tarjetas, Cuotas y Directos)
  // Precargar deuda pendiente real de todas las series en cuotas presentes en la ventana
  const seriePadreIds = Array.from(
    new Set(
      gastosDb
        .filter((g) => (g.totalCuotas || 1) > 1 || Boolean(g.gastoPadreId))
        .map((g) => g.gastoPadreId || g.id)
    )
  );
  const deudaSerieMap = new Map<string, PlanillaDeudaRestante>();

  if (seriePadreIds.length > 0) {
    const todasCuotasSeries = await prisma.gasto.findMany({
      where: {
        usuarioId: uId,
        OR: [
          { id: { in: seriePadreIds } },
          { gastoPadreId: { in: seriePadreIds } },
        ],
      },
      select: {
        id: true,
        gastoPadreId: true,
        monto: true,
        monedaOriginal: true,
        montoOriginal: true,
        tipoCambio: true,
        estado: true,
        totalCuotas: true,
      },
    });

    const agrupadasSerie = new Map<string, typeof todasCuotasSeries>();
    for (const c of todasCuotasSeries) {
      const rootId = c.gastoPadreId || c.id;
      const arr = agrupadasSerie.get(rootId) || [];
      arr.push(c);
      agrupadasSerie.set(rootId, arr);
    }

    for (const [rootId, cuotasSerie] of agrupadasSerie.entries()) {
      let montoRestante = 0;
      let cuotasPendientes = 0;
      let maxTotalCuotas = cuotasSerie.length;
      for (const c of cuotasSerie) {
        if ((c.totalCuotas || 1) > maxTotalCuotas) {
          maxTotalCuotas = c.totalCuotas;
        }
        if (c.estado !== EstadoPago.PENDIENTE) continue;
        const esUsdC = c.monedaOriginal === 'USD';
        const usdC = esUsdC
          ? c.montoOriginal
            ? Number(c.montoOriginal)
            : Number(c.monto) / (Number(c.tipoCambio) || tcGlobal)
          : null;
        const montoC =
          esUsdC && usdC != null ? Number((usdC * tcGlobal).toFixed(2)) : Number(c.monto);
        montoRestante += montoC;
        cuotasPendientes++;
      }
      deudaSerieMap.set(rootId, {
        montoRestante: Number(montoRestante.toFixed(2)),
        cuotasPendientes,
        cuotasTotales: maxTotalCuotas,
      });
    }
  }

  const filasCuotasMap = new Map<string, PlanillaFila>();

  for (const g of gastosDb) {
    const esTarjeta = g.metodoPago === MetodoPago.TARJETA_CREDITO;
    const catNombre = g.categoria?.nombre || 'General';
    const catMeta = obtenerColorCategoriaBackend(catNombre);
    const clasif = clasificarItemBackend({
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      concepto: g.concepto,
      categoria: catNombre,
      totalCuotas: g.totalCuotas,
      clasificacionBD: g.clasificacion,
    });

    const esUSD = g.monedaOriginal === 'USD';
    const montoUSD = esUSD
      ? g.montoOriginal
        ? Number(g.montoOriginal)
        : Number(g.monto) / (Number(g.tipoCambio) || tcGlobal)
      : null;
    const tc = esUSD ? tcGlobal : Number(g.tipoCambio || tcGlobal);
    const montoNum =
      esUSD && montoUSD != null ? Number((montoUSD * tcGlobal).toFixed(2)) : Number(g.monto);

    const colId = resolverColumnaId(g.periodoPago, g.ingresoId);
    const colObj = colMap.get(colId);
    const mp = formatMedioPago(g.metodoPago, g.tarjeta);

    const celda: PlanillaCelda = {
      itemId: g.id,
      dbId: g.id,
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      periodo: g.periodoPago,
      columnaId: colId,
      ingresoId: g.ingresoId || null,
      monto: montoNum,
      monedaOriginal: esUSD ? 'USD' : 'PEN',
      montoOriginal: montoUSD ? Number(montoUSD.toFixed(2)) : null,
      tipoCambio: tc,
      estado: g.estado,
      cuotaActual: g.totalCuotas > 1 ? g.cuotaActual : null,
      totalCuotas: g.totalCuotas > 1 ? g.totalCuotas : null,
      notas: g.notas || null,
      detallePayload: {
        id: g.id,
        dbId: g.id,
        tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
        clasificacion: clasif.clasificacion,
        concepto: g.concepto,
        categoria: catNombre,
        categoriaId: g.categoriaId || null,
        categoriaColor: g.categoria?.color || catMeta.color,
        categoriaIcono: g.categoria?.icono || catMeta.icono,
        tag: g.tag || null,
        monto: montoNum,
        monedaOriginal: esUSD ? 'USD' : 'PEN',
        montoOriginal: montoUSD ? Number(montoUSD.toFixed(2)) : null,
        tipoCambio: tc,
        fechaGasto: g.fechaGasto.toISOString(),
        fechaRegistro: g.createdAt.toISOString(),
        periodoPago: g.periodoPago,
        estado: g.estado,
        fechaPagoReal: g.fechaPagoReal ? g.fechaPagoReal.toISOString() : null,
        notas: g.notas || null,
        metodoPago: g.metodoPago,
        tarjetaId: g.tarjetaId || null,
        tarjetaNombre: g.tarjeta?.nombre || null,
        tarjetaBanco: g.tarjeta?.banco || null,
        tarjetaColor: g.tarjeta?.color || null,
        tarjetaUltimosCuatro: g.tarjeta?.ultimosCuatro || null,
        tarjetaDiaCorte: g.tarjeta?.diaCorte,
        tarjetaDiaPago: g.tarjeta?.diaPago,
        cuotaActual: g.cuotaActual,
        totalCuotas: g.totalCuotas,
        ingresoId: g.ingresoId || null,
        ingresoConcepto: g.ingreso?.concepto || colObj?.conceptoIngreso || null,
        ingresoTipo: g.ingreso?.tipo || colObj?.tipoIngreso || null,
      },
    };

    const esSerieCuotas = (g.totalCuotas || 1) > 1 || Boolean(g.gastoPadreId);
    if (esSerieCuotas) {
      const serieKey = `cuota:${g.gastoPadreId || g.id}`;
      const filaExistente = filasCuotasMap.get(serieKey);
      if (filaExistente && !filaExistente.celdas[colId]) {
        filaExistente.celdas[colId] = celda;
        if (esUSD && montoUSD) {
          filaExistente.monedaOriginal = 'USD';
          filaExistente.montoUsdReferencia = Number(montoUSD.toFixed(2));
        }
        continue;
      }
      if (!filaExistente) {
        const rootId = g.gastoPadreId || g.id;
        const nuevaFila: PlanillaFila = {
          rowKey: serieKey,
          tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
          clasificacion: clasif.clasificacion,
          medioPagoLabel: mp.label,
          medioPagoSublabel: mp.sublabel,
          medioPagoColor: mp.color,
          esTarjeta: mp.esTarjeta,
          concepto: limpiarConceptoCuota(g.concepto),
          subtexto: `${g.totalCuotas} cuotas`,
          categoria: catNombre,
          categoriaId: g.categoriaId || null,
          tag: g.tag || null,
          monedaOriginal: esUSD ? 'USD' : 'PEN',
          montoUsdReferencia: montoUSD ? Number(montoUSD.toFixed(2)) : null,
          deudaRestante: deudaSerieMap.get(rootId) || null,
          orden: g.orden ?? 0,
          celdas: { [colId]: celda },
        };
        filasCuotasMap.set(serieKey, nuevaFila);
        filas.push(nuevaFila);
        continue;
      }
    }

    filas.push({
      rowKey: `gasto:${g.id}`,
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      clasificacion: clasif.clasificacion,
      medioPagoLabel: mp.label,
      medioPagoSublabel: mp.sublabel,
      medioPagoColor: mp.color,
      esTarjeta: mp.esTarjeta,
      concepto: g.concepto,
      subtexto: g.tag || catNombre,
      categoria: catNombre,
      categoriaId: g.categoriaId || null,
      tag: g.tag || null,
      monedaOriginal: esUSD ? 'USD' : 'PEN',
      montoUsdReferencia: montoUSD ? Number(montoUSD.toFixed(2)) : null,
      deudaRestante: null,
      orden: g.orden ?? 0,
      celdas: { [colId]: celda },
    });
  }

  // 3. Calcular totales, conteos por estado y Resto por columna (Regla: ADELANTADO no resta al Resto)
  const conteoPorEstado: PlanillaConteoEstados = {
    todos: 0,
    pendiente: 0,
    pagado: 0,
    adelantado: 0,
  };

  for (const fila of filas) {
    for (const [colId, celda] of Object.entries(fila.celdas)) {
      const col = colMap.get(colId);
      if (!col) continue;
      conteoPorEstado.todos++;
      col.totalEgresos = Number((col.totalEgresos + celda.monto).toFixed(2));
      if (celda.estado === 'PAGADO') {
        conteoPorEstado.pagado++;
        col.totalPagado = Number((col.totalPagado + celda.monto).toFixed(2));
      } else if (celda.estado === 'ADELANTADO') {
        conteoPorEstado.adelantado++;
        col.totalAdelantado = Number((col.totalAdelantado + celda.monto).toFixed(2));
      } else {
        conteoPorEstado.pendiente++;
        col.totalPendiente = Number((col.totalPendiente + celda.monto).toFixed(2));
      }
    }
  }

  // Filtrar celdas y filas según estadoFiltro (conservando los totales reales de columna)
  const filasVisibles: PlanillaFila[] =
    estadoFiltro === 'TODOS'
      ? filas
      : filas
          .map((fila) => {
            const celdasFiltradas: Record<string, PlanillaCelda> = {};
            for (const [colId, celda] of Object.entries(fila.celdas)) {
              if (celda.estado === estadoFiltro) {
                celdasFiltradas[colId] = celda;
              }
            }
            return { ...fila, celdas: celdasFiltradas };
          })
          .filter((fila) => Object.keys(fila.celdas).length > 0);

  for (const col of columnas) {
    const egresoEfectivo = Number(Math.max(0, col.totalEgresos - col.totalAdelantado).toFixed(2));
    col.egresoEfectivo = egresoEfectivo;
    col.resto = Number((col.ingresoMonto - egresoEfectivo).toFixed(2));
    col.porcentajeLibre =
      col.ingresoMonto > 0
        ? Number(((col.resto / col.ingresoMonto) * 100).toFixed(1))
        : 0;

    if (col.ingresoId && ingresosPorPeriodo[col.periodo]) {
      const ingRef = ingresosPorPeriodo[col.periodo].find((i) => i.id === col.ingresoId);
      if (ingRef) {
        ingRef.totalGastosAsignados = col.totalEgresos;
        ingRef.disponible = col.resto;
      }
    }
  }

  // 4. Agrupar filas en secciones según agruparPor
  const secciones: PlanillaSeccion[] = [];

  const calcularSubtotales = (filasGrupo: PlanillaFila[]): Record<string, number> => {
    const subtotales: Record<string, number> = {};
    for (const col of columnas) {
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

  if (agruparPor === 'CLASIFICACION') {
    for (const def of ORDEN_CLASIFICACIONES) {
      const filasGrupo = filasVisibles.filter((f) => f.clasificacion === def.id);
      if (filasGrupo.length === 0) continue;
      secciones.push({
        id: def.id,
        titulo: def.titulo,
        subtitulo: def.subtitulo,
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
        subtitulo: `${filasGrupo.length} ${filasGrupo.length === 1 ? 'ítem' : 'ítems'}`,
        colorHex: meta.color,
        filas: filasGrupo,
        subtotalesPorColumna: calcularSubtotales(filasGrupo),
        deudaRestanteTotal: calcularDeudaSeccion(filasGrupo),
      });
    }
  }

  // Medios de pago únicos para filtro rápido
  const mediosSet = new Set<string>();
  for (const f of filas) mediosSet.add(f.medioPagoLabel);
  const mediosPagoDisponibles = Array.from(mediosSet).sort();

  const totalIngresos = Number(columnas.reduce((s, c) => s + c.ingresoMonto, 0).toFixed(2));
  const totalEgresos = Number(columnas.reduce((s, c) => s + c.totalEgresos, 0).toFixed(2));
  const totalEgresoEfectivo = Number(columnas.reduce((s, c) => s + c.egresoEfectivo, 0).toFixed(2));
  const totalPagado = Number(columnas.reduce((s, c) => s + c.totalPagado, 0).toFixed(2));
  const totalPendiente = Number(columnas.reduce((s, c) => s + c.totalPendiente, 0).toFixed(2));
  const totalAdelantado = Number(columnas.reduce((s, c) => s + c.totalAdelantado, 0).toFixed(2));
  const totalResto = Number(columnas.reduce((s, c) => s + c.resto, 0).toFixed(2));
  const porcentajeAhorro =
    totalIngresos > 0 ? Number(((totalResto / totalIngresos) * 100).toFixed(1)) : 0;
  const totalDeudaPendiente = Number(
    filas.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0).toFixed(2)
  );

  return {
    inicio,
    meses,
    agruparPor,
    estadoFiltro,
    conteoPorEstado,
    periodoActual: currentPeriodo,
    minPeriodo,
    moneda: usuario.monedaSimbolo || 'S/',
    tipoCambioUSD: tcGlobal,
    sueldoBaseMensual: sueldoBase,
    columnas,
    secciones,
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
    mediosPagoDisponibles,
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
      totalFilas: filasVisibles.length,
    },
  };
}
