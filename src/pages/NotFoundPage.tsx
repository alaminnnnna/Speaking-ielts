import { Link } from 'react-router-dom';
import { PageTransition } from '../components/layout/PageTransition';
import { SeoHead } from '../components/seo/SeoHead';

export function NotFoundPage() {
  return (
    <PageTransition>
      <SeoHead
        title="Page Not Found"
        description="That IELTS Speaking topic or page URL does not exist in the studio."
        path="/404"
        noindex
      />
      <div className="mx-auto max-w-lg rounded-3xl border border-[#E5E7EB] bg-white p-10 text-center card-shadow">
        <p className="text-5xl font-extrabold tracking-tight text-[#FFD400]">404</p>
        <h1 className="mt-3 text-2xl font-extrabold text-[#101828]">Page not found</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          That topic or page URL doesn’t exist in the studio. Jump back to Speaking or Vocabulary.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-extrabold text-white"
          >
            Back Home
          </Link>
          <Link
            to="/speaking"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E5E7EB] bg-white px-5 text-sm font-extrabold text-[#101828]"
          >
            Speaking Hub
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
