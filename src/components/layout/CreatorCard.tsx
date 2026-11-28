import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Package,
  Youtube,
} from 'lucide-react';
import { CREATOR } from '../../lib/constants';
import { CreatorAvatar } from '../ui/CreatorAvatar';
import { cn } from '../../lib/utils';

const SOCIAL_LINKS = [
  { label: 'Website', href: CREATOR.links.website, icon: Globe },
  { label: 'GitHub', href: CREATOR.links.github, icon: Github },
  { label: 'LinkedIn', href: CREATOR.links.linkedin, icon: Linkedin },
  { label: 'YouTube', href: CREATOR.links.youtube, icon: Youtube },
  { label: 'Instagram', href: CREATOR.links.instagram, icon: Instagram },
  { label: 'DEV', href: CREATOR.links.devto, icon: Code2 },
  { label: 'Hashnode', href: CREATOR.links.hashnode, icon: BookOpen },
  { label: 'npm', href: CREATOR.links.npm, icon: Package },
];

export function CreatorCard({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#E5E7EB] bg-white p-6 card-shadow',
        compact && 'p-5',
        className,
      )}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <CreatorAvatar size={compact ? 'md' : 'lg'} />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Built by {CREATOR.handle}
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#101828]">
              {CREATOR.name}{' '}
              <span className="font-bold text-[#6B7280]">({CREATOR.handle})</span>
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#6B7280]">
              {CREATOR.bio}
            </p>
            <p className="mt-2 text-sm font-bold text-[#101828]">
              “{CREATOR.tagline}”
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 self-start">
          <a
            href={CREATOR.links.lexis}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2 text-xs font-bold text-[#101828] transition-colors hover:border-[#101828] hover:bg-[#FFD400]"
          >
            <span>Lexis Spelling</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={CREATOR.links.deutschflow}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2 text-xs font-bold text-[#101828] transition-colors hover:border-[#101828] hover:bg-[#FFD400]"
          >
            <span>DeutschFlow</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4">
        {SOCIAL_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-1.5 text-xs font-bold text-[#101828] transition-colors hover:border-[#101828] hover:bg-[#FFD400]"
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
