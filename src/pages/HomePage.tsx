import { usePageTitle } from '../hooks/usePageTitle';
import { PageTransition } from '../components/layout/PageTransition';
import { HomeScreen } from '../components/home/HomeScreen';

export function HomePage() {
  usePageTitle();

  return (
    <PageTransition>
      <HomeScreen />
    </PageTransition>
  );
}
