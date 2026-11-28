import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  HelpCircle,
  Home,
  Info,
  Mic,
  Search,
  TrendingUp,
} from 'lucide-react';
import { BRAND_NAME } from '../../lib/constants';
import { getCoverageStats } from '../../lib/selectors';
import { calculateBandEstimate, cn } from '../../lib/utils';
import { EASE, getPerfScaledDuration, gsap, isMotionReduced } from '../../lib/motion';
import { useProgress } from '../../store/useProgress';
import { useUI } from '../../store/useUI';
import { OnlinePill } from '../pwa/OnlinePill';
import { Kbd } from '../ui/Kbd';
import { Footer } from './Footer';

const SIDEBAR_LINKS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/speaking', label: 'Speaking', icon: Mic, end: false },
  { to: '/vocabulary', label: 'Vocabulary', icon: BookOpen, end: false },
  { to: '/progress', label: 'Progress', icon: TrendingUp, end: true },
  { to: '/about', label: 'About', icon: Info, end: true },
];

const ROW_HEIGHT = 44;
const ROW_GAP = 4;

export function isQuestionPracticeRoute(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] !== 'speaking') return false;
  if ((parts[1] === 'part-1' || parts[1] === 'part-2' || parts[1] === 'part-3') && parts.length >= 4) {
    return true;
  }
  if (parts[1] === 'mock-test' && parts.length >= 4) {
    return true;
  }
  return false;
}

export function DesktopShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const setCommandOpen = useUI((s) => s.setCommandOpen);
  const setShortcutsOpen = useUI((s) => s.setShortcutsOpen);
  const vocabLearnedCount = useProgress((s) => s.vocabLearned.length);
  const practisedCount = useProgress((s) => s.practised.length);

  const lampRef = useRef<HTMLSpanElement>(null);
  const firstMountRef = useRef(true);

  const stats = getCoverageStats();
  const bandInfo = calculateBandEstimate(
    vocabLearnedCount,
    stats.totalVocabWords,
    practisedCount,
    stats.totalReady,
  );

  const checkActive = (to: string, end: boolean) => {
    if (to === '/speaking') {
      return pathname.startsWith('/speaking');
    }
    return end ? pathname === to : pathname.startsWith(to);
  };

  const activeIdx = Math.max(
    0,
    SIDEBAR_LINKS.findIndex((item) => checkActive(item.to, item.end)),
  );
  const activeLink = SIDEBAR_LINKS[activeIdx]?.to ?? '/';

  // Animate sliding yellow neon lamp strictly on Y transform (fixed row height)
  useLayoutEffect(() => {
    const lamp = lampRef.current;
    if (!lamp) return;

    const y = activeIdx * (ROW_HEIGHT + ROW_GAP);

    if (firstMountRef.current || isMotionReduced()) {
      firstMountRef.current = false;
      gsap.set(lamp, { y, opacity: 1 });
      return;
    }

    gsap.to(lamp, {
      y,
      opacity: 1,
      duration: getPerfScaledDuration(0.55),
      ease: EASE.royal,
      force3D: true,
      overwrite: 'auto',
    });
  }, [activeIdx]);

  const wideWorkspace = isQuestionPracticeRoute(pathname);

  return (
    <div className="flex min-h-dvh bg-[#F7F7F7] text-[#101828]">
      {/* Persistent Left Rail */}
      <aside
        aria-label="Primary Sidebar"
        data-lenis-prevent
        className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col justify-between border-r border-[#E5E7EB] bg-white px-4 py-5"
      >
        <div>
          <Link
            to="/"
            data-transition="quick"
            className="flex items-center gap-2 px-2 py-1 text-lg font-extrabold tracking-tight text-[#101828]"
          >
            <span>{BRAND_NAME}</span>
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FFD400]" />
            <span className="text-xs font-semibold text-[#6B7280]">Studio</span>
          </Link>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="mt-5 flex min-h-[42px] w-full items-center justify-between gap-2 rounded-full bg-[#FAFAFA] px-3.5 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F2F2F2] hover:text-[#101828]"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-4 w-4 text-[#101828]" />
              <span>Search</span>
            </span>
            <Kbd>⌘K</Kbd>
          </button>

          <nav aria-label="Main navigation" className="relative mt-6 space-y-1">
            {/* Fixed-height sliding neon indicator moved strictly via transform: translate3d(0, y, 0) */}
            <span
              ref={lampRef}
              aria-hidden="true"
              style={{ height: `${ROW_HEIGHT}px` }}
              className="pointer-events-none absolute inset-x-0 top-0 rounded-2xl bg-[#FFD400]"
            />

            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.to === activeLink;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-haptic="navSnap"
                  data-transition="sibling"
                  style={{ height: `${ROW_HEIGHT}px` }}
                  className={cn(
                    'relative z-10 flex items-center gap-3 rounded-2xl px-3.5 text-sm font-bold transition-colors',
                    isActive
                      ? 'text-[#101828]'
                      : 'text-[#6B7280] hover:bg-[#FAFAFA] hover:text-[#101828]',
                  )}
                >
                  <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={isActive ? 2.1 : 1.75} />
                  <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Band Meter Card */}
        <div className="space-y-2">
          <Link
            to="/progress"
            data-transition="quick"
            className="block rounded-2xl bg-[#FAFAFA] p-4 inner-highlight transition-colors hover:bg-[#F2F2F2]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Estimated Band
              </span>
              <span className="text-sm font-extrabold tabular-nums text-[#101828]">
                {bandInfo.band}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className="h-full origin-left rounded-full bg-[#FFD400] transition-transform duration-300"
                style={{ transform: `scaleX(${Math.max(0.08, bandInfo.percent / 100)})` }}
              />
            </div>
            <p className="mt-2 text-xs font-semibold text-[#6B7280]">
              {practisedCount} Qs · {vocabLearnedCount} words
            </p>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="nav-glass sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] px-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              {wideWorkspace ? 'Focused Practice Workspace' : 'IELTS Speaking Studio'}
            </span>
            <OnlinePill />
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/search"
              data-transition="quick"
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FAFAFA] px-3 text-xs font-bold text-[#6B7280] hover:text-[#101828]"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Browse Index</span>
            </Link>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts (?)"
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FAFAFA] px-3 text-xs font-bold text-[#101828] hover:bg-[#FFD400]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Shortcuts</span>
              <Kbd>?</Kbd>
            </button>
          </div>
        </header>

        <div className={cn('mx-auto w-full flex-1 px-6 py-8', wideWorkspace ? 'max-w-[1280px]' : 'max-w-5xl')}>
          {children}
        </div>

        {!wideWorkspace && <Footer />}
      </div>
    </div>
  );
}
