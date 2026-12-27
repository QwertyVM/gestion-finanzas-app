'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Wallet } from 'lucide-react';
import { SelectorIngresoMenu, type SelectorIngresoOption } from './SelectorIngresoMenu';

export type { SelectorIngresoOption };

interface SelectorIngresoPillProps {
  ingresoId?: string | null;
  ingresos: SelectorIngresoOption[];
  onAsignar: (nuevoIngresoId: string | null) => Promise<void> | void;
  disabled?: boolean;
}

export function SelectorIngresoPill({
  ingresoId,
  ingresos,
  onAsignar,
  disabled = false,
}: SelectorIngresoPillProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 160;
    const dropdownWidth = 188;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - dropdownWidth - 8));

    setMenuStyle({
      position: 'fixed',
      [openUpward ? 'bottom' : 'top']: `${Math.round(
        openUpward ? window.innerHeight - rect.top + 4 : rect.bottom + 4
      )}px`,
      left: `${Math.round(left)}px`,
      width: `${dropdownWidth}px`,
      zIndex: 9999,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => setOpen(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, updatePosition]);

  if (!ingresos || ingresos.length <= 1) return null;

  const sueldoBase = ingresos.find((i) => i.tipo === 'SUELDO') || ingresos[0];
  const ingresoAsignado = ingresos.find((i) => i.id === ingresoId);
  const esGrati = ingresoAsignado?.tipo === 'GRATIFICACION';

  const label = ingresoAsignado
    ? esGrati
      ? 'Grati'
      : ingresoAsignado.concepto.split(' ')[0]
    : 'Sueldo';

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  const handleSelect = async (nuevoId: string | null, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    try {
      setSaving(true);
      await onAsignar(nuevoId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled || saving}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1 bg-surface-subtle hover:bg-muted border border-border/80 text-foreground text-[11px] font-medium px-2 py-0.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
          saving ? 'opacity-50 animate-pulse' : ''
        }`}
        title="Cambiar cuenta o fuente de ingreso"
      >
        <Wallet className="w-3 h-3 text-primary shrink-0" />
        <span>{label}</span>
        <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
      </button>

      {mounted && open && (
        <SelectorIngresoMenu
          menuRef={menuRef}
          menuStyle={menuStyle}
          ingresoId={ingresoId}
          sueldoBaseId={sueldoBase?.id}
          ingresos={ingresos}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
