import { lazy } from 'react';
import { ResponsiveView } from '../ui/ResponsiveView';
import type { QuestionScreenVariantProps } from './QuestionScreen.desktop';

const QuestionScreenDesktop = lazy(() => import('./QuestionScreen.desktop'));
const QuestionScreenMobile = lazy(() => import('./QuestionScreen.mobile'));

export function QuestionScreen(props: QuestionScreenVariantProps) {
  return (
    <ResponsiveView
      desktop={QuestionScreenDesktop}
      mobile={QuestionScreenMobile}
      props={props}
    />
  );
}
