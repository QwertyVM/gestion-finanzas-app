'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_COLLAPSED = 'finanzas_sidebar_collapsed';
const STORAGE_AUTO_PLANILLA = 'finanzas_sidebar_auto_planilla';

export function useSidebarState(pathname: string) {
  const isPlanillaRoute = pathname === '/planilla';
  const [manualCollapsed, setManualCollapsed] = useState(false);
  const [autoCollapsePlanilla, setAutoCollapsePlanilla] = useState(true);
  const [planillaOverride, setPlanillaOverride] = useState<boolean | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCollapsed = window.localStorage.getItem(STORAGE_COLLAPSED);
      if (savedCollapsed !== null) {
        setManualCollapsed(savedCollapsed === 'true');
      }
      const savedAuto = window.localStorage.getItem(STORAGE_AUTO_PLANILLA);
      if (savedAuto !== null) {
        setAutoCollapsePlanilla(savedAuto === 'true');
      }
    } catch {
      // Ignorar si localStorage no está disponible
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    setPlanillaOverride(null);
  }, [isPlanillaRoute]);

  const effectiveCollapsed = hydrated
    ? isPlanillaRoute && autoCollapsePlanilla
      ? planillaOverride ?? true
      : manualCollapsed
    : false;

  const toggleCollapsed = useCallback(() => {
    if (isPlanillaRoute && autoCollapsePlanilla) {
      setPlanillaOverride((prev) => !(prev ?? true));
      return;
    }
    setManualCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_COLLAPSED, String(next));
      } catch {
        // noop
      }
      return next;
    });
  }, [isPlanillaRoute, autoCollapsePlanilla]);

  const toggleAutoCollapsePlanilla = useCallback(() => {
    setAutoCollapsePlanilla((prev) => {
      const next = !prev;
      setPlanillaOverride(null);
      try {
        window.localStorage.setItem(STORAGE_AUTO_PLANILLA, String(next));
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditable) return;

      const isBracket = e.key === '[' && !e.ctrlKey && !e.metaKey && !e.altKey;
      const isModB = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b';
      if (isBracket || isModB) {
        e.preventDefault();
        toggleCollapsed();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleCollapsed]);

  return {
    effectiveCollapsed,
    autoCollapsePlanilla,
    isPlanillaRoute,
    toggleCollapsed,
    toggleAutoCollapsePlanilla,
  };
}
