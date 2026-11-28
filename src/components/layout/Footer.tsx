import { Link } from 'react-router-dom';
import { BRAND_NAME } from '../../lib/constants';
import { getCoverageStats } from '../../lib/selectors';
import { CreatorCard } from './CreatorCard';

export function Footer() {
  const stats = getCoverageStats();

  return (
    <footer className="mt-16 border-t border-[#E5E7EB] bg-white pb-24 lg:pb-12">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CreatorCard compact />

        <div className="mt-8 flex flex-col gap-4 border-t border-[#E5E7EB] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-[#101828]">{BRAND_NAME} · IELTS Speaking Studio</span>
            <span aria-hidden="true">·</span>
            <span>
              {stats.totalPrompts.toLocaleString()} Speaking Prompts ({stats.totalReady} model answers ready)
            </span>
            <span aria-hidden="true">·</span>
            <span>{stats.totalVocabWords} Band 6 → 8 Upgrades</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-bold">
            <Link to="/speaking" className="hover:text-[#101828]">
              Speaking Hub
            </Link>
            <Link to="/vocabulary" className="hover:text-[#101828]">
              Vocabulary Lab
            </Link>
            <Link to="/speaking/mock-test" className="hover:text-[#101828]">
              Mock Test
            </Link>
            <Link to="/guide" className="hover:text-[#101828]">
              Band 8 Guide
            </Link>
            <Link to="/about" className="hover:text-[#101828]">
              About
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
