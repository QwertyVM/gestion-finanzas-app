'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { exportPlanillaToCsv } from '../helpers';
import { usePlanillaData } from './usePlanillaData';
import { usePlanillaMutations } from './usePlanillaMutations';

export type { ActiveCellPopover } from './usePlanillaMutations';

export function usePlanillaFinanciera() {
  const dataState = usePlanillaData();
  const mutations = usePlanillaMutations({
    data: dataState.data,
    setData: dataState.setData,
    realCurrent: dataState.realCurrent,
    fetchPlanilla: dataState.fetchPlanilla,
    openRecordModal: dataState.openRecordModal,
  });

  const navegarVentana = useCallback(
    (delta: number) => {
      mutations.setActivePopover(null);
      dataState.navegarVentana(delta);
    },
    [mutations.setActivePopover, dataState.navegarVentana]
  );

  const irAHoy = useCallback(() => {
    mutations.setActivePopover(null);
    dataState.irAHoy();
  }, [mutations.setActivePopover, dataState.irAHoy]);

  const handleExportCsv = useCallback(() => {
    if (!dataState.data) return;
    exportPlanillaToCsv({
      columnas: dataState.data.columnas,
      secciones: dataState.data.secciones,
      inicio: dataState.data.inicio,
      meses: dataState.data.meses,
    });
    toast.success('Planilla exportada a CSV');
  }, [dataState.data]);

  return {
    ...dataState,
    ...mutations,
    navegarVentana,
    irAHoy,
    handleExportCsv,
  };
}
