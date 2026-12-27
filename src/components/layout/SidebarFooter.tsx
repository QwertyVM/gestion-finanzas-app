'use client';

import React from 'react';
import { Sun, Moon, Maximize2 } from 'lucide-react';
import { UserMenu } from './UserMenu';

interface SidebarFooterProps {
  compact: boolean;
  isPlanillaRoute: boolean;
  autoCollapsePlanilla: boolean;
  onToggleAutoCollapsePlanilla: () => void;
  onToggleTheme: () => void;
}

export function SidebarFooter({
  compact,
  isPlanillaRoute,
  autoCollapsePlanilla,
  onToggleAutoCollapsePlanilla,
  onToggleTheme,
}: SidebarFooterProps) {
  return (
    <div className="pt-3 mt-4 border-t border-border/75 space-y-2.5">
      {isPlanillaRoute && (
        <button
          type="button"
          onClick={onToggleAutoCollapsePlanilla}
          aria-pressed={autoCollapsePlanilla}
          title={
            autoCollapsePlanilla
              ? 'Auto-colapso en Hoja de Control activado (clic para desactivar)'
              : 'Activar auto-colapso automático en Hoja de Control'
          }
          className={`w-full flex items-center rounded-xl text-[11px] font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            compact ? 'justify-center p-1.5' : 'justify-between px-2.5 py-1.5'
          } ${
            autoCollapsePlanilla
              ? 'bg-primary-soft text-primary-soft-foreground'
              : 'bg-muted/70 text-muted-foreground hover:text-foreground'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            <Maximize2 className="w-3.5 h-3.5 shrink-0" />
            {!compact && <span className="truncate">Auto-colapsar</span>}
          </span>
          {!compact && (
            <span className="text-[10px] font-semibold">
              {autoCollapsePlanilla ? 'ON' : 'OFF'}
            </span>
          )}
        </button>
      )}

      <div
        className={`flex items-center gap-1.5 ${
          compact ? 'flex-col' : 'justify-between px-0.5'
        }`}
      >
        <UserMenu compact={compact} popoverPosition="top" />

        <button
          type="button"
          onClick={onToggleTheme}
          className="relative inline-flex items-center justify-center w-8 h-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Cambiar tema claro/oscuro"
          aria-label="Cambiar tema claro u oscuro"
        >
          <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="w-4 h-4 absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>
      </div>
    </div>
  );
}
