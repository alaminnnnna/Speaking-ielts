import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { cn } from '../../lib/utils';

export function OnlinePill({ className }: { className?: string }) {
  const isOnline = useOnlineStatus();

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors duration-300',
        isOnline
          ? 'border-[#E5E7EB] bg-[#FAFAFA] text-[#6B7280]'
          : 'border-[#101828]/15 bg-[#101828] text-white',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-2 w-2 rounded-full transition-colors duration-300',
          isOnline ? 'bg-[#FFD400]' : 'bg-[#6B7280]',
        )}
      />
      <span>{isOnline ? 'Online' : 'Offline'}</span>
    </span>
  );
}
