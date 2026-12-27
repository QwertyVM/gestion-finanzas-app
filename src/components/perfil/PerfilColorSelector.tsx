'use client';

import React from 'react';

const PRESET_COLORS = ['#6366f1', '#10b981', '#8b5cf6', '#f59e0b', '#0ea5e9', '#ec4899'];

interface PerfilColorSelectorProps {
  color: string;
  onColorChange: (val: string) => void;
}

export function PerfilColorSelector({ color, onColorChange }: PerfilColorSelectorProps) {
  return (
    <div className="sm:col-span-2">
      <label className="text-xs font-semibold text-foreground block mb-2">Color de Identidad</label>
      <div className="flex items-center gap-2.5 flex-wrap">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onColorChange(c)}
            aria-label={`Seleccionar color ${c}`}
            className={`w-8 h-8 rounded-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              color === c ? 'scale-110 ring-2 ring-ring ring-offset-2 ring-offset-background' : 'opacity-75 hover:opacity-100'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    </div>
  );
}
