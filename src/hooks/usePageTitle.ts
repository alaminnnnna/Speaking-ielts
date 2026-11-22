import { useEffect } from 'react';
import { BRAND_NAME, PRODUCT_TITLE } from '../lib/constants';

const DEFAULT_DESCRIPTION =
  'Practice 1,100+ authentic IELTS Speaking Part 1, Part 2, and Part 3 questions with Band 6 to Band 8+ upgrades, Bengali meanings, voice recording, and full mock exams.';

export function usePageTitle(pageTitle?: string, description?: string) {
  useEffect(() => {
    const fullTitle = pageTitle ? `${pageTitle} | ${BRAND_NAME}` : PRODUCT_TITLE;
    const desc = description || DEFAULT_DESCRIPTION;
    document.title = fullTitle;

    const setMeta = (selector: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', desc);
  }, [pageTitle, description]);
}
