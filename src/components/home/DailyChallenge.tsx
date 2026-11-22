import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getDailyChallengeCard } from '../../lib/selectors';

export function DailyChallenge() {
  const { category, card } = getDailyChallengeCard();

  return (
    <section className="mt-10 rounded-3xl bg-white p-6 card-shadow sm:p-7">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Daily Cue Card · {category.category} · {card.subtopic}
          </p>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#101828] sm:text-2xl">
            {card.prompt}
          </h2>
          <p className="mt-2 text-sm text-[#6B7280]">
            {card.bullets.slice(0, 3).join(' · ')}
          </p>
        </div>

        <Link
          to={`/speaking/part-2/${category.slug}/${card.id}`}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#101828] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#344054]"
        >
          <span>Practice Today&apos;s Card</span>
          <ArrowRight className="h-4 w-4 text-[#FFD400]" />
        </Link>
      </div>
    </section>
  );
}
