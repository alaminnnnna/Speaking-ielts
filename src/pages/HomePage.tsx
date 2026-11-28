import { buildHomeSeo } from '../lib/seo';
import { PageTransition } from '../components/layout/PageTransition';
import { HomeScreen } from '../components/home/HomeScreen';
import { SeoHead } from '../components/seo/SeoHead';

export function HomePage() {
  const seo = buildHomeSeo();

  return (
    <PageTransition>
      <SeoHead {...seo} />
      <HomeScreen />
    </PageTransition>
  );
}
