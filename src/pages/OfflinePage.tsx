import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Home, Mic, WifiOff } from 'lucide-react';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { SeoHead } from '../components/seo/SeoHead';

export function OfflinePage() {
  const practisedCount = useProgress((s) => s.practised.length);
  const vocabLearnedCount = useProgress((s) => s.vocabLearned.length);
  const favouritesCount = useProgress((s) => s.favourites.length);

  return (
    <PageTransition>
      <SeoHead
        title="Offline Mode"
        description="You are offline. Saved IELTS prompts, models, flashcards, and progress stay available on your device."
        path="/offline"
        noindex
      />
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E5E7EB] bg-white p-7 text-center inner-highlight card-shadow sm:p-10">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#101828] text-[#FFD400]">
          <WifiOff className="h-6 w-6" />
        </div>

        <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Offline Mode Ready
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828] sm:text-3xl">
          You&apos;re practicing offline
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#6B7280]">
          No internet connection right now — and that&apos;s fine. Your saved speaking prompts,
          model answers, flashcards, and progress stay right here on your device.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 text-left">
          <div className="rounded-2xl bg-[#FAFAFA] p-3.5">
            <Mic className="h-4 w-4 text-[#101828]" />
            <p className="mt-2 text-lg font-extrabold tabular-nums text-[#101828]">
              {practisedCount}
            </p>
            <p className="text-[11px] font-bold text-[#6B7280]">Practised</p>
          </div>
          <div className="rounded-2xl bg-[#FAFAFA] p-3.5">
            <BookOpen className="h-4 w-4 text-[#101828]" />
            <p className="mt-2 text-lg font-extrabold tabular-nums text-[#101828]">
              {vocabLearnedCount}
            </p>
            <p className="text-[11px] font-bold text-[#6B7280]">Vocab Learned</p>
          </div>
          <div className="rounded-2xl bg-[#FAFAFA] p-3.5">
            <CheckCircle2 className="h-4 w-4 text-[#12B76A]" />
            <p className="mt-2 text-lg font-extrabold tabular-nums text-[#101828]">
              {favouritesCount}
            </p>
            <p className="text-[11px] font-bold text-[#6B7280]">Saved Prompts</p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] hover:bg-[#f2c800]"
          >
            <Home className="h-4 w-4" />
            <span>Go to Home</span>
          </Link>

          <Link
            to="/speaking/part-2"
            className="inline-flex min-h-[48px] items-center rounded-full bg-[#FAFAFA] px-5 text-sm font-bold text-[#101828] hover:bg-[#E5E7EB]/60"
          >
            Open Cue Cards
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
