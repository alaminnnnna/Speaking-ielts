import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { coreVocabTopics, speakingVocabCategories } from '../data';
import { getAllVocabPairs } from '../lib/selectors';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Tabs } from '../components/ui/Tabs';
import { UpgradeRow } from '../components/vocab/UpgradeRow';
import { SeoHead } from '../components/seo/SeoHead';

type VocabTab = 'core' | 'speaking' | 'weak';

export function VocabularyHubPage() {
  const siteUrl = getSiteUrl();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: VocabTab = rawTab === 'speaking' || rawTab === 'weak' ? rawTab : 'core';

  const vocabLearned = useProgress((s) => s.vocabLearned);
  const vocabWeak = useProgress((s) => s.vocabWeak);
  const allPairs = getAllVocabPairs();
  const weakItems = allPairs.filter((p) => vocabWeak.includes(p.id));

  return (
    <PageTransition>
      <SeoHead
        title="Vocabulary Lab"
        description="Master 400 Band 6 to Band 8 IELTS vocabulary upgrades across 14 core topics and 10 speaking discourse sets with Bengali meanings, flashcards & quizzes."
        path="/vocabulary"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Vocabulary Lab', path: '/vocabulary' },
          ]),
        ]}
      />
      <Breadcrumbs items={[{ label: 'Vocabulary Lab' }]} />

      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Lexical Resource · Band 6 → Band 8
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl">
            Vocabulary Upgrade Lab
          </h1>
          <p className="mt-2 text-sm text-[#6B7280] sm:text-base">
            14 core IELTS topics (280 words verbatim) + 10 speaking discourse & idiom sets (120
            items) · {vocabLearned.length} learned.
          </p>
        </div>

        <Tabs
          layoutId="vocab-hub-tabs"
          value={tab}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          options={[
            { id: 'core', label: '14 Core Topics', count: coreVocabTopics.length },
            { id: 'speaking', label: '10 Speaking Sets', count: speakingVocabCategories.length },
            { id: 'weak', label: 'Weak Words', count: weakItems.length },
          ]}
        />
      </div>

      {tab === 'core' && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreVocabTopics.map((t, idx) => {
            const done = t.words.filter((_, wIdx) => vocabLearned.includes(`${t.id}:${wIdx}`)).length;
            return (
              <Link
                key={t.id}
                to={`/vocabulary/${t.slug}`}
                className="group rounded-2xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                  <span>{String(idx + 1).padStart(2, '0')} · {t.words.length} pairs</span>
                  <span>
                    {done}/{t.words.length} learned
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#101828] group-hover:underline">
                  {t.topic}
                </h2>
                <p className="mt-2 font-bn text-xs text-[#6B7280]">
                  e.g. {t.words[0]?.meaning} — {t.words[0]?.b6} →{' '}
                  <strong className="text-[#101828]">{t.words[0]?.b8}</strong>
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#101828]">
                  <span>Browse · Flashcards · Quiz</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {tab === 'speaking' && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {speakingVocabCategories.map((c, idx) => {
            const done = c.words.filter((_, wIdx) => vocabLearned.includes(`${c.id}:${wIdx}`)).length;
            return (
              <Link
                key={c.id}
                to={`/vocabulary/${c.slug}`}
                className="group rounded-2xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                  <span>{String(idx + 1).padStart(2, '0')} · {c.words.length} speaking phrases</span>
                  <span>
                    {done}/{c.words.length} learned
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#101828] group-hover:underline">
                  {c.topic}
                </h2>
                <p className="mt-2 text-xs text-[#6B7280]">
                  {c.words[0]?.b6} → <strong className="text-[#101828]">{c.words[0]?.b8}</strong>
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {tab === 'weak' && (
        <div className="mt-8 space-y-3">
          {weakItems.length === 0 ? (
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center">
              <p className="text-base font-extrabold text-[#101828]">
                No flagged weak words yet
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Flag tricky words in Browse mode or click “Again” in Flashcards to practice them
                here.
              </p>
            </div>
          ) : (
            weakItems.map((item, idx) => (
              <UpgradeRow
                key={item.id}
                wordId={item.id}
                meaning={item.meaning}
                b6={item.b6}
                b8={item.b8}
                example={item.example}
                index={idx}
              />
            ))
          )}
        </div>
      )}
    </PageTransition>
  );
}
