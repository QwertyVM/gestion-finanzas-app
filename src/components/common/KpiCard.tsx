import React from 'react';
import { cn } from '@/lib/utils';
import type { PastelTone } from './StatusBadge';

interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: PastelTone;
  highlighted?: boolean;
  onClick?: () => void;
  active?: boolean;
  className?: string;
}

const iconToneClasses: Record<PastelTone, string> = {
  mint: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border',
  amber: 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border',
  rose: 'bg-pastel-rose-bg text-pastel-rose-fg border-pastel-rose-border',
  indigo: 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border',
  lavender: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border',
  sky: 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border',
  neutral: 'bg-muted text-muted-foreground border-border/80',
};

const highlightedToneClasses: Record<PastelTone, string> = {
  mint: 'bg-pastel-mint-bg/65 border-pastel-mint-border',
  amber: 'bg-pastel-amber-bg/65 border-pastel-amber-border',
  rose: 'bg-pastel-rose-bg/65 border-pastel-rose-border',
  indigo: 'bg-pastel-indigo-bg/65 border-pastel-indigo-border',
  lavender: 'bg-pastel-lavender-bg/65 border-pastel-lavender-border',
  sky: 'bg-pastel-sky-bg/65 border-pastel-sky-border',
  neutral: 'bg-pastel-mint-bg/65 border-pastel-mint-border',
};

export function KpiCard({
  label,
  value,
  subtitle,
  badge,
  icon,
  tone = 'neutral',
  highlighted = false,
  onClick,
  active = false,
  className,
}: KpiCardProps) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      className={cn(
        'text-left w-full rounded-2xl border p-4 shadow-xs transition-all duration-150 space-y-2',
        highlighted ? highlightedToneClasses[tone] : 'bg-card border-border/80',
        onClick &&
          'cursor-pointer hover:border-border hover:shadow-sm active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        active && 'ring-2 ring-primary/45 border-primary/60',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
          {label}
        </span>
        {icon && (
          <span
            className={cn(
              'w-7 h-7 rounded-xl border flex items-center justify-center shrink-0',
              iconToneClasses[tone]
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <div className="text-xl sm:text-2xl font-bold leading-tight text-foreground money-value">
          {value}
        </div>
        {badge}
      </div>

      {subtitle && (
        <div className="text-[11px] text-muted-foreground leading-relaxed tabular-nums">
          {subtitle}
        </div>
      )}
    </Tag>
  );
}
