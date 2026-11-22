import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { useProgress } from '../../store/useProgress';

export function ContinueCard() {
  const lastContinue = useProgress((s) => s.lastContinue);
  if (!lastContinue) return null;

  return (
    <section className="mt-6 rounded-3xl bg-[#101828] p-5 text-white card-shadow sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#FFD400]">
            Continue Where You Left Off · {lastContinue.part}
          </p>
          <h2 className="mt-1 truncate text-lg font-extrabold tracking-tight text-white sm:text-xl">
            {lastContinue.title}
          </h2>
          <p className="mt-0.5 truncate text-xs font-medium text-white/70">
            {lastContinue.subtitle}
          </p>
        </div>

        <Link
          to={lastContinue.route}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>Resume Practice</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
