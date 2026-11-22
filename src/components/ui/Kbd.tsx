import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#FAFAFA] px-1.5 py-0.5 font-sans text-[11px] font-bold text-[#6B7280]',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
