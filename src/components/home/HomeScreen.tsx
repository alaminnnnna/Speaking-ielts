import { lazy } from 'react';
import { ResponsiveView } from '../ui/ResponsiveView';

const HomeScreenDesktop = lazy(() => import('./HomeScreen.desktop'));
const HomeScreenMobile = lazy(() => import('./HomeScreen.mobile'));

export function HomeScreen() {
  return (
    <ResponsiveView
      desktop={HomeScreenDesktop}
      mobile={HomeScreenMobile}
      props={{}}
    />
  );
}
