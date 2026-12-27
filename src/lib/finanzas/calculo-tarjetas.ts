import { EstadoPago } from '@prisma/client';
import type {
  EgresoConsolidado,
  MontoMonedaDesglose,
  ResumenDeudaTarjetas,
  TarjetaDeudaDetalle,
} from './types';

interface TarjetaBaseInput {
  id: string;
  nombre: string;
  banco: string;
  ultimosCuatro?: string | null;
  diaCorte: number;
  diaPago: number;
  color: string;
}

export interface GastoFuturoTarjetaInput {
  tarjetaId: string | null;
  monto: any;
  monedaOriginal: string;
  montoOriginal: any;
  tipoCambio: any;
  periodoPago: string;
  totalCuotas: number;
}

function round2(n: number): number {
  return Number(n.toFixed(2));
}

function crearDesgloseVacio(): MontoMonedaDesglose {
  return {
    soles: 0,
    dolaresUSD: 0,
    dolaresEnSoles: 0,
    totalSoles: 0,
    conteo: 0,
  };
}

function acumularEnDesglose(
  target: MontoMonedaDesglose,
  item: {
    monto: number;
    monedaOriginal?: string | null;
    montoOriginal?: number | null;
    tipoCambio?: number | null;
  },
  tcGlobal: number
) {
  target.conteo += 1;
  if (item.monedaOriginal === 'USD') {
    const usd =
      item.montoOriginal != null
        ? Number(item.montoOriginal)
        : Number(item.monto) / (Number(item.tipoCambio) || tcGlobal);
    target.dolaresUSD += usd;
  } else {
    target.soles += Number(item.monto);
  }
}

function finalizarDesglose(
  raw: MontoMonedaDesglose,
  tcGlobal: number
): MontoMonedaDesglose {
  const soles = round2(raw.soles);
  const dolaresUSD = round2(raw.dolaresUSD);
  const dolaresEnSoles = round2(dolaresUSD * tcGlobal);
  return {
    soles,
    dolaresUSD,
    dolaresEnSoles,
    totalSoles: round2(soles + dolaresEnSoles),
    conteo: raw.conteo,
  };
}

function sumarDesgloses(
  a: MontoMonedaDesglose,
  b: MontoMonedaDesglose,
  tcGlobal: number
): MontoMonedaDesglose {
  return finalizarDesglose(
    {
      soles: a.soles + b.soles,
      dolaresUSD: a.dolaresUSD + b.dolaresUSD,
      dolaresEnSoles: 0,
      totalSoles: 0,
      conteo: a.conteo + b.conteo,
    },
    tcGlobal
  );
}

export function calcularResumenDeudaTarjetas(params: {
  periodo: string;
  siguientePeriodo: string;
  tipoCambioUSD: number;
  monedaSimbolo: string;
  tarjetasDb: TarjetaBaseInput[];
  egresosConsolidados: EgresoConsolidado[];
  gastosFuturosPendientes: GastoFuturoTarjetaInput[];
}): ResumenDeudaTarjetas {
  const {
    periodo,
    siguientePeriodo,
    tipoCambioUSD,
    monedaSimbolo,
    tarjetasDb,
    egresosConsolidados,
    gastosFuturosPendientes,
  } = params;
  const tc = Number(tipoCambioUSD || 4.0);

  const totalesMesPendiente = crearDesgloseVacio();
  const totalesMesTotal = crearDesgloseVacio();
  const totalesFuturo = crearDesgloseVacio();

  const detallesSinPct: Omit<TarjetaDeudaDetalle, 'porcentajeDeudaTotal'>[] =
    tarjetasDb.map((t) => {
      const mesPend = crearDesgloseVacio();
      const mesPag = crearDesgloseVacio();
      const mesTot = crearDesgloseVacio();

      for (const item of egresosConsolidados) {
        if (item.tarjetaId !== t.id) continue;
        acumularEnDesglose(mesTot, item, tc);
        acumularEnDesglose(totalesMesTotal, item, tc);

        if (item.estado === EstadoPago.PENDIENTE) {
          acumularEnDesglose(mesPend, item, tc);
          acumularEnDesglose(totalesMesPendiente, item, tc);
        } else {
          acumularEnDesglose(mesPag, item, tc);
        }
      }

      const futRaw = crearDesgloseVacio();
      let siguientePeriodoSoles = 0;
      let cuotasFuturasConteo = 0;

      for (const g of gastosFuturosPendientes) {
        if (g.tarjetaId !== t.id) continue;
        const montoNum = Number(g.monto);
        const montoOrig = g.montoOriginal != null ? Number(g.montoOriginal) : null;
        const tcItem = g.tipoCambio != null ? Number(g.tipoCambio) : tc;
        const esUSD = g.monedaOriginal === 'USD';
        const usdVal = esUSD ? (montoOrig != null ? montoOrig : montoNum / tcItem) : 0;
        const montoEnSoles = esUSD ? round2(usdVal * tc) : montoNum;

        acumularEnDesglose(
          futRaw,
          { monto: montoNum, monedaOriginal: g.monedaOriginal, montoOriginal: montoOrig, tipoCambio: tcItem },
          tc
        );
        acumularEnDesglose(
          totalesFuturo,
          { monto: montoNum, monedaOriginal: g.monedaOriginal, montoOriginal: montoOrig, tipoCambio: tcItem },
          tc
        );

        if (g.periodoPago === siguientePeriodo) {
          siguientePeriodoSoles += montoEnSoles;
        }
        if ((g.totalCuotas || 1) > 1) {
          cuotasFuturasConteo += 1;
        }
      }

      const mesActualPendiente = finalizarDesglose(mesPend, tc);
      const mesActualPagado = finalizarDesglose(mesPag, tc);
      const mesActualTotal = finalizarDesglose(mesTot, tc);
      const futuroFinal = finalizarDesglose(futRaw, tc);
      const deudaTotalAcumulada = sumarDesgloses(mesActualPendiente, futuroFinal, tc);

      return {
        id: t.id,
        nombre: t.nombre,
        banco: t.banco,
        ultimosCuatro: t.ultimosCuatro || null,
        diaCorte: t.diaCorte,
        diaPago: t.diaPago,
        color: t.color,
        mesActualPendiente,
        mesActualPagado,
        mesActualTotal,
        futuroPendiente: {
          ...futuroFinal,
          siguientePeriodoTotalSoles: round2(siguientePeriodoSoles),
          cuotasFuturasConteo,
        },
        deudaTotalAcumulada,
        tieneDolares: mesActualTotal.dolaresUSD > 0 || futuroFinal.dolaresUSD > 0,
      };
    });

  const totMesPendiente = finalizarDesglose(totalesMesPendiente, tc);
  const totMesTotal = finalizarDesglose(totalesMesTotal, tc);
  const totFuturo = finalizarDesglose(totalesFuturo, tc);
  const totDeudaAcumulada = sumarDesgloses(totMesPendiente, totFuturo, tc);

  const tarjetas: TarjetaDeudaDetalle[] = detallesSinPct
    .map((t) => ({
      ...t,
      porcentajeDeudaTotal:
        totDeudaAcumulada.totalSoles > 0
          ? Number(((t.deudaTotalAcumulada.totalSoles / totDeudaAcumulada.totalSoles) * 100).toFixed(1))
          : 0,
    }))
    .sort((a, b) => {
      if (b.deudaTotalAcumulada.totalSoles !== a.deudaTotalAcumulada.totalSoles) {
        return b.deudaTotalAcumulada.totalSoles - a.deudaTotalAcumulada.totalSoles;
      }
      return b.mesActualTotal.totalSoles - a.mesActualTotal.totalSoles;
    });

  return {
    periodo,
    tipoCambioUSD: tc,
    monedaSimbolo,
    tarjetas,
    totales: {
      mesActualPendiente: totMesPendiente,
      mesActualTotal: totMesTotal,
      futuroPendiente: totFuturo,
      deudaTotalAcumulada: totDeudaAcumulada,
      tieneDolares: totMesTotal.dolaresUSD > 0 || totFuturo.dolaresUSD > 0,
    },
  };
}
