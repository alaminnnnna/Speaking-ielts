import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Menu, Search } from 'lucide-react';
import { BRAND_NAME } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { useUI } from '../../store/useUI';
import { useHaptics } from '../../hooks/useHaptics';
import { navigateWithTransition } from '../../lib/transitionController';
import { OnlinePill } from '../pwa/OnlinePill';
import { Sheet } from '../ui/Sheet';
import { Footer } from './Footer';
import { isQuestionPracticeRoute } from './DesktopShell';
import { MobileFloatingNav, PRIMARY_MOBILE_TABS } from './MobileFloatingNav';

const QUICK_MENU_LINKS = [
  { to: '/', label: 'Home Studio' },
  { to: '/speaking', label: 'Speaking Hub' },
  { to: '/speaking/part-1', label: 'Part 1 · Interview' },
  { to: '/speaking/part-2', label: 'Part 2 · Cue Cards' },
  { to: '/speaking/part-3', label: 'Part 3 · Discussion' },
  { to: '/speaking/mock-test', label: '14-Min Mock Exam' },
  { to: '/vocabulary', label: 'Vocabulary Lab' },
  { to: '/progress', label: 'Progress & Offline' },
  { to: '/about', label: 'About & Developer' },
  { to: '/guide', label: 'Band 8+ Guide' },
  { to: '/search', label: 'Full Index Search' },
];

function getMobileHeaderTitle(pathname: string): { title: string; isRoot: boolean } {
  if (pathname === '/') return { title: `${BRAND_NAME} · Studio`, isRoot: true };
  if (pathname === '/speaking') return { title: 'Speaking Studio', isRoot: true };
  if (pathname === '/vocabulary') return { title: 'Vocabulary Lab', isRoot: true };
  if (pathname === '/progress') return { title: 'Progress', isRoot: true };
  if (pathname === '/about') return { title: 'About', isRoot: true };
  if (pathname.startsWith('/speaking/part-1')) return { title: 'Part 1 Interview', isRoot: false };
  if (pathname.startsWith('/speaking/part-2')) return { title: 'Part 2 Cue Cards', isRoot: false };
  if (pathname.startsWith('/speaking/part-3')) return { title: 'Part 3 Discussion', isRoot: false };
  if (pathname.startsWith('/speaking/mock-test')) return { title: 'Mock Exam', isRoot: false };
  if (pathname.startsWith('/vocabulary/')) return { title: 'Vocab Study', isRoot: false };
  if (pathname === '/guide') return { title: 'Band 8 Guide', isRoot: false };
  if (pathname === '/search') return { title: 'Search', isRoot: false };
  if (pathname === '/offline') return { title: 'Offline Mode', isRoot: false };
  return { title: BRAND_NAME, isRoot: false };
}

export function MobileShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { trigger } = useHaptics();
  const setCommandOpen = useUI((s) => s.setCommandOpen);
  const mobileMenuOpen = useUI((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUI((s) => s.setMobileMenuOpen);
  const setTransitionKind = useUI((s) => s.setTransitionKind);
  const isRecording = useUI((s) => s.isRecording);
  const { title, isRoot } = getMobileHeaderTitle(pathname);
  const isPracticeDockRoute = isQuestionPracticeRoute(pathname);
  const swipeAreaRef = useRef<HTMLDivElement>(null);

  // Page edge-swipe across the 5 primary top-level tabs when NOT on a practice question route
  useEffect(() => {
    const el = swipeAreaRef.current;
    if (!el || isPracticeDockRoute || isRecording) return;

    let startX = 0;
    let startY = 0;
    let activeTouch = false;

    const isInteractiveZone = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'input, textarea, select, audio, canvas, [data-no-swipe], .overflow-x-auto',
        ),
      );
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || isInteractiveZone(e.target)) {
        activeTouch = false;
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      activeTouch = true;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!activeTouch || e.changedTouches.length !== 1) return;
      activeTouch = false;

      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;

      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) {
        const curIdx = PRIMARY_MOBILE_TABS.findIndex((t) => t.match(pathname));
        const baseIdx = curIdx >= 0 ? curIdx : 0;
        const delta = dx < 0 ? 1 : -1;
        const nextIdx = baseIdx + delta;
        if (nextIdx >= 0 && nextIdx < PRIMARY_MOBILE_TABS.length) {
          const target = PRIMARY_MOBILE_TABS[nextIdx];
          trigger('select');
          setTransitionKind('sibling');
          navigateWithTransition(target.to, navigate, {
            kind: 'sibling',
            direction: delta > 0 ? 1 : -1,
          });
        }
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [isPracticeDockRoute, isRecording, navigate, pathname, setTransitionKind, trigger]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#F7F7F7] text-[#101828]">
      {/* Compact Mobile Top App Bar */}
      <header className="nav-glass sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b border-[#E5E7EB] px-3">
        <div className="flex min-w-0 items-center gap-2">
          {!isRoot ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#101828] active:bg-[#FAFAFA]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <Link
              to="/"
              data-transition="quick"
              className="inline-flex h-11 items-center gap-1.5 pl-1.5 text-base font-extrabold tracking-tight text-[#101828]"
            >
              <span>{BRAND_NAME}</span>
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FFD400]" />
            </Link>
          )}

          {!isRoot && (
            <span className="truncate text-sm font-extrabold tracking-tight text-[#101828]">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <OnlinePill />

          {isPracticeDockRoute && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#FAFAFA] px-3 text-xs font-extrabold text-[#101828] active:bg-[#FFD400]"
            >
              <Menu className="h-3.5 w-3.5" />
              <span>Menu</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search questions and vocabulary"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#101828] active:bg-[#FFD400]"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div
        ref={swipeAreaRef}
        className={cn('mx-auto w-full flex-1 px-4 py-5', isPracticeDockRoute ? 'pb-28' : 'pb-32')}
      >
        {children}
      </div>

      {!isPracticeDockRoute && <Footer />}

      {!isPracticeDockRoute && <MobileFloatingNav />}

      <Sheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Jump to Section"
      >
        <div className="grid grid-cols-1 gap-2">
          {QUICK_MENU_LINKS.map((item) => (
            <button
              key={item.to}
              type="button"
              data-haptic="navSnap"
              onClick={() => {
                setMobileMenuOpen(false);
                setTransitionKind('quick');
                navigateWithTransition(item.to, navigate, { kind: 'quick', direction: 1 });
              }}
              className={cn(
                'flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-extrabold transition-colors',
                pathname === item.to
                  ? 'bg-[#FFD400] text-[#101828]'
                  : 'bg-[#FAFAFA] text-[#101828] hover:bg-[#E5E7EB]/60',
              )}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
