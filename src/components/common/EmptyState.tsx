import React from 'react';
import { cn } from '@/lib/utils';
import type { PastelTone } from './StatusBadge';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: PastelTone;
  className?: string;
}

const iconToneClasses: Record<PastelTone, string> = {
  indigo: 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border',
  mint: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border',
  amber: 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border',
  rose: 'bg-pastel-rose-bg text-pastel-rose-fg border-pastel-rose-border',
  lavender: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border',
  sky: 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border',
  neutral: 'bg-muted text-muted-foreground border-border/80',
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'indigo',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'bg-card border border-border/80 rounded-2xl p-8 sm:p-10 text-center shadow-xs flex flex-col items-center justify-center gap-3',
        className
      )}
    >
      {icon && (
        <div
          className={cn(
            'w-11 h-11 rounded-2xl border flex items-center justify-center',
            iconToneClasses[tone]
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-md">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
