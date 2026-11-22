import { lazy } from 'react';
import { ResponsiveView } from '../ui/ResponsiveView';
import type { TopicBrowserProps } from './TopicBrowser.desktop';

const TopicBrowserDesktop = lazy(() => import('./TopicBrowser.desktop'));
const TopicBrowserMobile = lazy(() => import('./TopicBrowser.mobile'));

export type { TopicBrowserItem, TopicBrowserProps } from './TopicBrowser.desktop';

export function TopicBrowser(props: TopicBrowserProps) {
  return (
    <ResponsiveView
      desktop={TopicBrowserDesktop}
      mobile={TopicBrowserMobile}
      props={props}
    />
  );
}
