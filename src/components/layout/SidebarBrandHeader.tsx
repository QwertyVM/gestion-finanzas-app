'use client';

import React from 'react';
import Link from 'next/link';
import { Wallet, X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface SidebarBrandHeaderProps {
  compact: boolean;
  onLinkClick: () => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export function SidebarBrandHeader({
  compact,
  onLinkClick,
  onToggleCollapse,
  onCloseMobile,
}: SidebarBrandHeaderProps) {
  return (
    <div
      className={`flex items-center pt-0.5 ${
        compact ? 'flex-col gap-2.5' : 'justify-between px-1.5'
      }`}
    >
      <Link
        href="/"
        onClick={onLinkClick}
        className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
        title="FinanzApp — Inicio"
      >
        <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 shrink-0">
          <Wallet className="w-4 h-4" />
        </div>
        {!compact && (
          <div>
            <span className="font-semibold text-sm tracking-tight text-foreground block leading-none">
              FinanzApp
            </span>
            <span className="text-[11px] text-muted-foreground font-normal">
              Control Personal
            </span>
          </div>
        )}
      </Link>

      <button
        type="button"
        onClick={onToggleCollapse}
        className="hidden md:inline-flex p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={compact ? 'Expandir barra lateral ([)' : 'Colapsar barra lateral ([)'}
        aria-label={compact ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
      >
        {compact ? (
          <PanelLeftOpen className="w-4 h-4" />
        ) : (
          <PanelLeftClose className="w-4 h-4" />
        )}
      </button>

      <button
        type="button"
        onClick={onCloseMobile}
        className="md:hidden p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Cerrar menú"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
