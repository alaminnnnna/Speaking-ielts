import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { getLenis } from './lib/motion';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { SpeakingHubPage } from './pages/SpeakingHubPage';
import { Part1GridPage } from './pages/Part1GridPage';
import { Part1TopicPage } from './pages/Part1TopicPage';
import { Part1QuestionPage } from './pages/Part1QuestionPage';
import { Part2CategoriesPage } from './pages/Part2CategoriesPage';
import { Part2CategoryListPage } from './pages/Part2CategoryListPage';
import { LegacyCueCardRedirect, Part2CardPage } from './pages/Part2CardPage';
import { Part3GridPage } from './pages/Part3GridPage';
import { Part3TopicPage } from './pages/Part3TopicPage';
import { Part3QuestionPage } from './pages/Part3QuestionPage';
import { MockTestPage } from './pages/MockTestPage';
import { MockTestStepPage } from './pages/MockTestStepPage';
import { VocabularyHubPage } from './pages/VocabularyHubPage';
import { VocabularyTopicPage } from './pages/VocabularyTopicPage';
import { ProgressPage } from './pages/ProgressPage';
import { GuidePage } from './pages/GuidePage';
import { SearchPage } from './pages/SearchPage';
import { OfflinePage } from './pages/OfflinePage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function StudioRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/speaking" element={<SpeakingHubPage />} />
      <Route path="/speaking/part-1" element={<Part1GridPage />} />
      <Route path="/speaking/part-1/:topic" element={<Part1TopicPage />} />
      <Route path="/speaking/part-1/:topic/:questionId" element={<Part1QuestionPage />} />
      <Route path="/speaking/part-2" element={<Part2CategoriesPage />} />
      <Route path="/speaking/part-2/card/:id" element={<LegacyCueCardRedirect />} />
      <Route path="/speaking/part-2/:category" element={<Part2CategoryListPage />} />
      <Route path="/speaking/part-2/:category/:cardId" element={<Part2CardPage />} />
      <Route path="/speaking/part-3" element={<Part3GridPage />} />
      <Route path="/speaking/part-3/:topic" element={<Part3TopicPage />} />
      <Route path="/speaking/part-3/:topic/:questionId" element={<Part3QuestionPage />} />
      <Route path="/speaking/mock-test" element={<MockTestPage />} />
      <Route path="/speaking/mock-test/:sessionId/:step" element={<MockTestStepPage />} />
      <Route path="/vocabulary" element={<VocabularyHubPage />} />
      <Route path="/vocabulary/:topic" element={<VocabularyTopicPage />} />
      <Route path="/vocabulary/:topic/:mode" element={<VocabularyTopicPage />} />
      <Route path="/progress" element={<ProgressPage />} />
      <Route path="/guide" element={<GuidePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/offline" element={<OfflinePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppShell>
        <StudioRoutes />
      </AppShell>
    </BrowserRouter>
  );
}
