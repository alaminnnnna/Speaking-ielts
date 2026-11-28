import { useMemo } from 'react';
import { part1Topics } from '../data';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { TopicBrowser, type TopicBrowserItem } from '../components/speaking/TopicBrowser';
import { SeoHead } from '../components/seo/SeoHead';

export function Part1GridPage() {
  const practised = useProgress((s) => s.practised);
  const siteUrl = getSiteUrl();

  const items: TopicBrowserItem[] = useMemo(() => {
    const practisedSet = new Set(practised);
    return part1Topics.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.topic,
      subtitle: t.questions[0]?.q ?? '',
      totalCount: t.questions.length,
      readyCount: t.questions.filter((q) => q.status === 'ready').length,
      doneCount: t.questions.filter((q) => practisedSet.has(q.id)).length,
      to: `/speaking/part-1/${t.slug}`,
      searchText: t.questions.map((q) => q.q).join(' '),
    }));
  }, [practised]);

  return (
    <PageTransition>
      <SeoHead
        title="Part 1 Topics"
        description={`Browse ${part1Topics.length} authentic IELTS Speaking Part 1 topics and 382 interview questions with Band 8+ models, recording, and Bengali vocabulary hints.`}
        path="/speaking/part-1"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Speaking', path: '/speaking' },
            { name: 'Part 1', path: '/speaking/part-1' },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Part 1 Topics' },
        ]}
      />

      <TopicBrowser
        kicker="Part 1 · Introduction & Interview"
        heading={`All ${part1Topics.length} Part 1 Topics`}
        description="382 everyday questions. Tap any topic to start the Think → Speak → Learn loop."
        searchPlaceholder="Filter Part 1 topics or questions..."
        items={items}
      />
    </PageTransition>
  );
}
