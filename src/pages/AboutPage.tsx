import {
  ArrowUpRight,
  BookOpen,
  Code2,
  ExternalLink,
  Github,
  Globe,
  Headphones,
  Instagram,
  Linkedin,
  MapPin,
  MessageSquare,
  Mic,
  Package,
  ShieldCheck,
  Sparkles,
  Youtube,
} from 'lucide-react';
import changelog from '../data/changelog.json';
import { BRAND_NAME, CREATOR, PRODUCT_TITLE } from '../lib/constants';
import { ABOUT_FAQS, buildAboutSeo } from '../lib/seo';
import { getCoverageStats } from '../lib/selectors';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { SeoHead } from '../components/seo/SeoHead';
import { Accordion } from '../components/ui/Accordion';
import { CreatorAvatar } from '../components/ui/CreatorAvatar';

const PROFILE_LINKS = [
  { label: 'Website', href: CREATOR.links.website, icon: Globe },
  { label: 'GitHub', href: CREATOR.links.github, icon: Github },
  { label: 'LinkedIn', href: CREATOR.links.linkedin, icon: Linkedin },
  { label: 'YouTube', href: CREATOR.links.youtube, icon: Youtube },
  { label: 'Instagram', href: CREATOR.links.instagram, icon: Instagram },
  { label: 'DEV', href: CREATOR.links.devto, icon: Code2 },
  { label: 'Hashnode', href: CREATOR.links.hashnode, icon: BookOpen },
  { label: 'npm', href: CREATOR.links.npm, icon: Package },
];

const THREE_STEPS = [
  {
    step: '01 · Think',
    title: 'Organise 2–3 natural ideas first',
    desc: 'Read the question, listen to the natural prompt, or jot brief keywords without reading any scripted answer.',
    icon: Sparkles,
  },
  {
    step: '02 · Speak',
    title: 'Answer aloud with real timing',
    desc: 'Use the 1-min prep & 2-min Part 2 speak timers and record locally on your device so you hear your real fluency.',
    icon: Mic,
  },
  {
    step: '03 · Learn',
    title: 'Compare Band 6 vs Band 8+ & Bengali hints',
    desc: 'Reveal the Band 8 model side-by-side, inspect clickable yellow vocabulary chips with Bengali meanings, and shadow spoken chunks.',
    icon: Headphones,
  },
];

export function AboutPage() {
  const seo = buildAboutSeo();
  const stats = getCoverageStats();
  const recentEntries = changelog.entries.slice(0, 3);
  const issuesHref = (CREATOR.links.issues || '').trim();

  return (
    <PageTransition>
      <SeoHead {...seo} />
      <Breadcrumbs items={[{ label: 'About' }]} />

      <div className="space-y-10">
        {/* Hero */}
        <header className="max-w-3xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Platform · Privacy · Developer
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl">
            About <span className="marker-highlight">{PRODUCT_TITLE}</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Built for Bangladeshi IELTS learners who want deliberate speaking practice—upgrading
            everyday Band 6 phrasing into clear, natural Band 8+ English without memorised scripts.
          </p>
        </header>

        {/* BLOCK A: THE PLATFORM */}
        <section aria-labelledby="about-platform" className="space-y-6">
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow sm:p-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Block A · How the Studio Works
            </p>
            <h2 id="about-platform" className="mt-1 text-2xl font-extrabold text-[#101828]">
              {stats.totalPrompts.toLocaleString()} speaking prompts &amp; {stats.totalVocabWords} vocabulary upgrades
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B7280]">
              Instead of reading textbook passages passively, every Part 1 question, Part 2 Cue
              Card, Part 3 discussion, and 14-minute mock test follows a focused 3-step loop:
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {THREE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                        {item.step}
                      </span>
                      <Icon className="h-4 w-4 text-[#101828]" />
                    </div>
                    <h3 className="mt-2.5 text-base font-extrabold text-[#101828]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#FFD400]/60 bg-[#FFD400]/12 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#101828]" />
              <div className="text-xs leading-relaxed text-[#101828]">
                <span className="font-extrabold">Local-First Privacy:</span> No account or sign-up
                needed. Everything—your progress, learned vocabulary, mock scores, notes, and voice
                recordings—stays strictly on your own device in browser localStorage and IndexedDB.
              </div>
            </div>
          </div>

          {/* 6-Item FAQ Accordion */}
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold tracking-tight text-[#101828]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {ABOUT_FAQS.map((faq, idx) => (
                <Accordion key={faq.question} title={faq.question} defaultOpen={idx === 0}>
                  <p className="text-sm leading-relaxed text-[#6B7280]">{faq.answer}</p>
                </Accordion>
              ))}
            </div>
          </div>
        </section>

        {/* BLOCK B: THE DEVELOPER */}
        <section
          aria-labelledby="about-developer"
          className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow sm:p-8"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Block B · The Developer
          </p>

          <div className="mt-3 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <CreatorAvatar size="lg" />
              <div>
                <h2 id="about-developer" className="text-2xl font-extrabold tracking-tight text-[#101828]">
                  {CREATOR.name}{' '}
                  <span className="font-bold text-[#6B7280]">({CREATOR.handle})</span>
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#6B7280]">
                  <MapPin className="h-3.5 w-3.5 text-[#101828]" />
                  <span>{CREATOR.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{CREATOR.role}</span>
                </p>
                <p className="mt-3 text-sm font-extrabold text-[#101828]">
                  “{CREATOR.tagline}”
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                  <span className="font-bold text-[#101828]">Stack:</span>{' '}
                  {CREATOR.stack.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* All Profile Links including npm */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-5">
            {PROFILE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2 text-xs font-bold text-[#101828] transition-colors hover:border-[#101828] hover:bg-[#FFD400]"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              );
            })}
          </div>

          {/* More from Alaminnna */}
          <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              More from {BRAND_NAME}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <a
                href={CREATOR.links.lexis}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#101828]"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#101828]">Lexis IELTS Spelling</p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Listening dictation &amp; high-frequency IELTS spelling drills
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:text-[#101828]" />
              </a>

              <a
                href={CREATOR.links.deutschflow}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#101828]"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#101828]">DeutschFlow</p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Interactive German learning &amp; spaced fluency companion
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:text-[#101828]" />
              </a>
            </div>
          </div>
        </section>

        {/* BLOCK C: CREDITS, VERSION & LEGAL */}
        <section
          aria-labelledby="about-credits"
          className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Block C · Credits &amp; Releases
              </p>
              <h2 id="about-credits" className="mt-1 text-xl font-extrabold text-[#101828]">
                Version v{changelog.version} &amp; Disclaimer
              </h2>
            </div>

            {issuesHref && (
              <a
                href={issuesHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#101828] px-4 text-xs font-extrabold text-white hover:bg-[#344054]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#FFD400]" />
                <span>Report a problem / suggest a topic</span>
              </a>
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#6B7280]">
            <p>
              <strong className="text-[#101828]">Educational Disclaimer:</strong>{' '}
              {PRODUCT_TITLE} is an independent, free educational practice tool created for learners
              preparing for IELTS Speaking. IELTS is a registered trademark of University of
              Cambridge ESOL, the British Council, and IDP Education Australia; this platform is not
              affiliated with or endorsed by those organisations.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Recent Changelog
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              {recentEntries.map((entry) => (
                <div
                  key={entry.version}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#101828]">
                    <span className="rounded-full bg-[#FFD400] px-2.5 py-0.5">
                      v{entry.version}
                    </span>
                    <span className="tabular-nums text-[#6B7280]">{entry.date}</span>
                  </div>
                  <p className="mt-2.5 text-sm font-extrabold text-[#101828]">{entry.title}</p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#6B7280]">
                    {entry.notes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
