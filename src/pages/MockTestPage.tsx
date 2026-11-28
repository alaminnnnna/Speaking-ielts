import { useNavigate } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { formatTimer } from '../lib/utils';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { SeoHead } from '../components/seo/SeoHead';

export function MockTestPage() {
  const navigate = useNavigate();
  const siteUrl = getSiteUrl();
  const createMockSession = useProgress((s) => s.createMockSession);
  const mockHistory = useProgress((s) => s.mockHistory);

  const handleStartMock = () => {
    const session = createMockSession();
    navigate(`/speaking/mock-test/${session.id}/part1-1`);
  };

  return (
    <PageTransition>
      <SeoHead
        title="14-Minute Mock Exam"
        description="Simulate a complete 11-14 minute IELTS Speaking exam across Part 1, Part 2 cue card, and Part 3 discussion with Band 8+ review."
        path="/speaking/mock-test"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Speaking', path: '/speaking' },
            { name: 'Mock Test', path: '/speaking/mock-test' },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Mock Test' },
        ]}
      />

      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Simulated IELTS Speaking Exam
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
            Full 11–14 Minute Mock Test
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280]">
            Real examiner pacing: answer every prompt aloud before unlocking model answers on your
            final summary sheet.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 card-shadow sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#FAFAFA] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                Stage 1 · 4–5 mins
              </p>
              <p className="mt-1 text-base font-extrabold text-[#101828]">Part 1 Warm-Up</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                4 personal questions across 2 everyday topics.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAFAFA] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                Stage 2 · 3–4 mins
              </p>
              <p className="mt-1 text-base font-extrabold text-[#101828]">Part 2 Cue Card</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                1-minute prep countdown + 2-minute uninterrupted long turn.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAFAFA] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                Stage 3 · 4–5 mins
              </p>
              <p className="mt-1 text-base font-extrabold text-[#101828]">Part 3 Discussion</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                4 abstract follow-up questions linked to your Cue Card.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartMock}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-7 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Full Mock Test</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {mockHistory.length > 0 && (
          <section className="rounded-3xl bg-white p-6 card-shadow">
            <h2 className="text-lg font-extrabold text-[#101828]">Recent Mock Runs</h2>
            <div className="mt-3 space-y-2">
              {mockHistory.slice(0, 5).map((run, i) => (
                <div
                  key={`${run.date}-${i}`}
                  className="flex items-center justify-between rounded-2xl bg-[#FAFAFA] px-4 py-3 text-xs font-bold text-[#101828]"
                >
                  <span>{new Date(run.date).toLocaleDateString()}</span>
                  <span>{formatTimer(run.durationSec)}</span>
                  <span className="rounded-full bg-[#FFD400] px-2.5 py-0.5">
                    Band {run.selfRating.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
}
