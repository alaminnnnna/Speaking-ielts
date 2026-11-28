import { BAND_CRITERIA, EXAM_PARTS_GUIDE } from '../lib/constants';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { SeoHead } from '../components/seo/SeoHead';

export function GuidePage() {
  const siteUrl = getSiteUrl();

  return (
    <PageTransition>
      <SeoHead
        title="Band 8 Examiner Guide"
        description="Understand how IELTS Speaking examiners score Band 6 vs Band 8 across Fluency, Lexical Resource, Grammar & Pronunciation with Bengali tips."
        path="/guide"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Band 8 Guide', path: '/guide' },
          ]),
        ]}
      />
      <Breadcrumbs items={[{ label: 'Band 8 Guide' }]} />

      <div className="max-w-3xl">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Official IELTS Speaking Assessment
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl">
          How Examiners Score <span className="marker-highlight">Band 6 vs Band 8</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          Your Speaking band is an average of four equal criteria (25% each). Notice how Band 8 is
          about natural phrasing, clarity, and flexibility—not memorizing robotic C2 words.
        </p>
      </div>

      {/* 3 Exam Parts Timing & Strategy */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {EXAM_PARTS_GUIDE.map((item) => (
          <div
            key={item.part}
            className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 card-shadow"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                <span>{item.part}</span>
                <span className="text-[#101828]">{item.duration}</span>
              </div>
              <h2 className="mt-2 text-lg font-extrabold text-[#101828]">{item.title}</h2>
              <p className="mt-1 text-xs font-semibold text-[#6B7280]">{item.questionsCount}</p>
              <p className="mt-3 rounded-xl bg-[#FAFAFA] p-3 text-xs font-bold text-[#101828]">
                {item.strategy}
              </p>
            </div>
            <p className="mt-3 font-bn text-xs leading-relaxed text-[#6B7280]">{item.tipBn}</p>
          </div>
        ))}
      </section>

      {/* 4 Official Criteria Table */}
      <section className="mt-10 space-y-5">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#101828]">
          The 4 Band Descriptors Explained
        </h2>

        {BAND_CRITERIA.map((c, idx) => (
          <div
            key={c.id}
            className="rounded-3xl border border-[#E5E7EB] bg-white p-6 card-shadow"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-extrabold text-[#101828]">
                0{idx + 1}. {c.title}
              </h3>
              <span className="rounded-full bg-[#FFD400] px-3 py-1 text-xs font-extrabold text-[#101828]">
                Weight: {c.weight}
              </span>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                  Band 6
                </p>
                <p className="mt-1.5 text-sm text-[#6B7280]">{c.band6}</p>
              </div>
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#101828]">
                  Band 7
                </p>
                <p className="mt-1.5 text-sm text-[#101828]">{c.band7}</p>
              </div>
              <div className="rounded-2xl border border-[#FFD400] bg-[#FFD400]/15 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#101828]">
                  Band 8 Target
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#101828]">{c.band8}</p>
              </div>
            </div>

            <p className="mt-4 font-bn text-sm font-medium text-[#101828]">
              <strong>বাংলা টিপস:</strong> {c.tipBn}
            </p>
          </div>
        ))}
      </section>
    </PageTransition>
  );
}
