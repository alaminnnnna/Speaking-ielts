import { useRef } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface CelebrationBannerProps {
  topicTitle: string;
  doneCount: number;
  totalCount: number;
  nextTopicTitle: string | null;
  onNextTopic: () => void;
  onReviewTopic: () => void;
}

export function CelebrationBanner({
  topicTitle,
  doneCount,
  totalCount,
  nextTopicTitle,
  onNextTopic,
  onReviewTopic,
}: CelebrationBannerProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!cardRef.current) return;
      if (isMotionReduced()) {
        gsap.fromTo(cardRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.72, ease: EASE.royal, clearProps: 'transform' },
      );
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.85, delay: 0.18, ease: EASE.royal },
        );
      }
    },
    { scope: cardRef },
  );

  return (
    <div
      ref={cardRef}
      className="rounded-3xl bg-white p-7 text-center inner-highlight card-shadow sm:p-9"
    >
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#FFD400] text-[#101828]">
        <CheckCircle2 className="h-7 w-7" />
      </div>

      <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#12B76A]">
        Topic Complete
      </p>
      <h2 className="mt-1 inline-block text-2xl font-extrabold tracking-tight text-[#101828] sm:text-3xl">
        Finished {topicTitle}
        <span
          ref={lineRef}
          aria-hidden="true"
          className="mt-2 block h-0.5 w-full rounded-full bg-[#FFD400]"
        />
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-[#6B7280]">
        You have practised {doneCount} of {totalCount} prompts in this topic. Keep your streak
        moving onto the next topic or review your answers.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          data-haptic="success"
          onClick={onNextTopic}
          className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
        >
          <span>{nextTopicTitle ? `Next topic: ${nextTopicTitle}` : 'Next topic'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onReviewTopic}
          className="inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full bg-[#FAFAFA] px-5 text-sm font-bold text-[#101828] transition-colors hover:bg-[#E5E7EB]/60"
        >
          Back to topic overview
        </button>
      </div>
    </div>
  );
}
