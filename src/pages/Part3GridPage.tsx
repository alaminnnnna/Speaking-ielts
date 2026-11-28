import { useMemo } from 'react';
import { part3Topics } from '../data';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { TopicBrowser, type TopicBrowserItem } from '../components/speaking/TopicBrowser';
import { SeoHead } from '../components/seo/SeoHead';

export function Part3GridPage() {
  const practised = useProgress((s) => s.practised);
  const siteUrl = getSiteUrl();

  const items: TopicBrowserItem[] = useMemo(() => {
    const practisedSet = new Set(practised);
    return part3Topics.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.topic,
      subtitle: t.questions[0]?.q ?? '',
      totalCount: t.questions.length,
      readyCount: t.questions.filter((q) => q.status === 'ready').length,
      doneCount: t.questions.filter((q) => practisedSet.has(q.id)).length,
      to: `/speaking/part-3/${t.slug}`,
      searchText: t.questions.map((q) => q.q).join(' '),
    }));
  }, [practised]);

  return (
    <PageTransition>
      <SeoHead
        title="Part 3 Discussion"
        description={`Browse ${part3Topics.length} IELTS Speaking Part 3 topics and 585 abstract discussion questions built on crisp PEEL structure and Band 8+ answers.`}
        path="/speaking/part-3"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Speaking', path: '/speaking' },
            { name: 'Part 3 Discussion', path: '/speaking/part-3' },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Part 3 Discussion' },
        ]}
      />

      <TopicBrowser
        kicker="Part 3 · Abstract Discussion (PEEL Structure)"
        heading={`All ${part3Topics.length} Part 3 Topics`}
        description="585 analytical discussion questions. Build depth using Point → Explain → Example → Link."
        searchPlaceholder="Filter Part 3 topics or questions..."
        items={items}
      />
    </PageTransition>
  );
}
