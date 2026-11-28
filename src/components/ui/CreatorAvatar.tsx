import { useState } from 'react';
import { CREATOR } from '../../lib/constants';
import { cn } from '../../lib/utils';

export function CreatorAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const [failed, setFailed] = useState(false);

  const px = size === 'sm' ? 40 : size === 'lg' ? 64 : 48;
  const sizeCls =
    size === 'sm'
      ? 'h-10 w-10 text-base'
      : size === 'lg'
        ? 'h-16 w-16 text-xl'
        : 'h-12 w-12 text-lg';

  if (failed) {
    return (
      <div
        aria-label={CREATOR.handle}
        style={{ width: px, height: px }}
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full bg-[#101828] font-extrabold text-[#FFD400] ring-2 ring-[#FFD400]',
          sizeCls,
        )}
      >
        AA
      </div>
    );
  }

  return (
    <img
      src={CREATOR.avatarUrl}
      alt={`${CREATOR.name} (${CREATOR.handle})`}
      width={px}
      height={px}
      onError={() => setFailed(true)}
      loading="lazy"
      decoding="async"
      className={cn(
        'shrink-0 rounded-full border border-[#E5E7EB] object-cover ring-2 ring-[#FFD400]/60',
        sizeCls,
      )}
    />
  );
}
