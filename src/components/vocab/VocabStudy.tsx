import { lazy } from 'react';
import { ResponsiveView } from '../ui/ResponsiveView';
import type { VocabStudyProps } from './VocabStudy.desktop';

const VocabStudyDesktop = lazy(() => import('./VocabStudy.desktop'));
const VocabStudyMobile = lazy(() => import('./VocabStudy.mobile'));

export type { VocabStudyMode, VocabStudyProps, VocabStudyWord } from './VocabStudy.desktop';

export function VocabStudy(props: VocabStudyProps) {
  return (
    <ResponsiveView
      desktop={VocabStudyDesktop}
      mobile={VocabStudyMobile}
      props={props}
    />
  );
}
