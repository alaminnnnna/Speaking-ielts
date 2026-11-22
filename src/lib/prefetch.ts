let questionPrefetched = false;

export function prefetchQuestionModules(isDesktop: boolean) {
  if (questionPrefetched || typeof window === 'undefined') return;
  questionPrefetched = true;
  if (isDesktop) {
    void import('../components/speaking/QuestionScreen.desktop');
  } else {
    void import('../components/speaking/QuestionScreen.mobile');
  }
  void import('../components/speaking/LearnPanel');
}
