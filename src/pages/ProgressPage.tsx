import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  HardDrive,
  RotateCcw,
  Share,
  Sliders,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import { getAllVocabPairs, getCoverageStats } from '../lib/selectors';
import { calculateBandEstimate, cn, formatTimer } from '../lib/utils';
import {
  clearAllRecordings,
  estimateStorageUsage,
  formatBytes,
  getRecordingsStats,
  MAX_RECORDINGS,
} from '../lib/storage';
import { preloadTickAudio } from '../lib/haptics';
import { syncHtmlPerfAttribute } from '../lib/perf';
import { useProgress } from '../store/useProgress';
import { useSettings, type PerfMode } from '../store/useSettings';
import { usePWA } from '../hooks/usePWA';
import { useHaptics } from '../hooks/useHaptics';
import { usePerfTier } from '../hooks/usePerfTier';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ProgressRing } from '../components/ui/ProgressRing';
import { SeoHead } from '../components/seo/SeoHead';

export function ProgressPage() {
  const progress = useProgress();
  const settings = useSettings();
  const pwa = usePWA();
  const haptics = useHaptics();
  const activePerfTier = usePerfTier();
  const stats = getCoverageStats();
  const allPairs = getAllVocabPairs();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [recStats, setRecStats] = useState<{ count: number; totalBytes: number }>({
    count: 0,
    totalBytes: 0,
  });
  const [storageInfo, setStorageInfo] = useState<{
    usageBytes: number | null;
    quotaBytes: number | null;
    persisted: boolean;
  }>({ usageBytes: null, quotaBytes: null, persisted: false });

  const refreshStorageInfo = useCallback(async () => {
    const [recs, est] = await Promise.all([getRecordingsStats(), estimateStorageUsage()]);
    setRecStats(recs);
    setStorageInfo(est);
  }, []);

  useEffect(() => {
    void refreshStorageInfo();
  }, [refreshStorageInfo]);

  const band = calculateBandEstimate(
    progress.vocabLearned.length,
    stats.totalVocabWords,
    progress.practised.length,
    stats.totalReady,
  );

  const weakWords = allPairs.filter((p) => progress.vocabWeak.includes(p.id));

  const handleExport = () => {
    const json = progress.exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alaminnna-ielts-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ ok: true, text: 'Progress JSON downloaded.' });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = progress.importData(text);
    setFeedback({ ok: res.ok, text: res.message });
    e.target.value = '';
  };

  const handleClearRecordings = async () => {
    await clearAllRecordings();
    await refreshStorageInfo();
    haptics.trigger('warning');
    setFeedback({ ok: true, text: 'Cleared saved local practice recordings.' });
  };

  const handleDownloadOffline = async () => {
    await pwa.downloadForOffline();
    await refreshStorageInfo();
    haptics.trigger('success');
    setFeedback({ ok: true, text: 'App pages, fonts, and datasets cached for offline study.' });
  };

  return (
    <PageTransition>
      <SeoHead
        title="Progress & Settings"
        description="Track your speaking practice progress, offline bundle, recordings, haptics, and animation performance settings."
        path="/progress"
        noindex
      />
      <Breadcrumbs items={[{ label: 'Progress & Settings' }]} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Local-First Progress &amp; Device Settings
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
            Study Progress, Offline &amp; Preferences
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-haptic="select"
            onClick={handleExport}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-[#101828] px-4 text-xs font-extrabold text-white hover:bg-[#344054]"
          >
            <Download className="h-3.5 w-3.5 text-[#FFD400]" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            data-haptic="tap"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-extrabold text-[#101828] hover:border-[#101828]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              data-haptic="warning"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-bold text-[#D92D20] hover:border-[#D92D20]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          ) : (
            <button
              type="button"
              data-haptic="warning"
              onClick={() => {
                progress.resetAll();
                setConfirmReset(false);
                setFeedback({ ok: true, text: 'All local progress cleared.' });
              }}
              className="inline-flex min-h-[42px] items-center rounded-full bg-[#D92D20] px-4 text-xs font-extrabold text-white"
            >
              Confirm Clear All
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <p
          className={`mt-4 rounded-2xl border px-4 py-3 text-sm font-bold ${
            feedback.ok
              ? 'border-[#12B76A]/40 bg-[#12B76A]/10 text-[#101828]'
              : 'border-[#D92D20]/40 bg-[#D92D20]/10 text-[#D92D20]'
          }`}
        >
          {feedback.text}
        </p>
      )}

      {/* Summary Rings & Stats */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 inner-highlight card-shadow">
          <ProgressRing progress={band.percent / 100} size={80} label={band.band} sublabel="Band" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
              Estimated Band
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-[#101828]">
              {band.percent}% overall mastery
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 inner-highlight card-shadow">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
            Speaking Practised
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#101828]">
            {progress.practised.length}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#6B7280]">
            {progress.favourites.length} bookmarked questions
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 inner-highlight card-shadow">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
            Vocabulary Learned
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#101828]">
            {progress.vocabLearned.length}
            <span className="text-base font-bold text-[#6B7280]">/{stats.totalVocabWords}</span>
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#6B7280]">
            {progress.vocabWeak.length} marked weak
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 inner-highlight card-shadow">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
            Study Streak
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#101828]">
            {progress.streak.count} days
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#6B7280]">
            {progress.mockHistory.length} completed mocks
          </p>
        </div>
      </div>

      {/* Settings: Haptics, Motion & Offline PWA Storage */}
      <section
        id="settings"
        className="mt-8 grid gap-5 lg:grid-cols-2"
      >
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#101828]" />
            <h2 className="text-lg font-extrabold text-[#101828]">
              Haptics, Sound, Motion &amp; Performance
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#6B7280]">
            Tailor tactile pulses, subtle acoustic ticks, and frame-rate tier on any phone or PC.
          </p>

          <div className="mt-5 space-y-4">
            {/* Haptics On/Off */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Haptic Feedback</p>
                <p className="text-xs text-[#6B7280]">Subtle tap response on buttons, cards &amp; timers</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.hapticsEnabled}
                data-haptic="select"
                onClick={() => settings.setHapticsEnabled(!settings.hapticsEnabled)}
                className={cn(
                  'min-h-[38px] min-w-[74px] rounded-full px-3 text-xs font-extrabold transition-colors',
                  settings.hapticsEnabled
                    ? 'bg-[#FFD400] text-[#101828]'
                    : 'bg-[#E5E7EB] text-[#6B7280]',
                )}
              >
                {settings.hapticsEnabled ? 'On' : 'Off'}
              </button>
            </div>

            {/* Haptic Strength */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Haptic Strength</p>
                <p className="text-xs text-[#6B7280]">Light is crisp (8ms); Medium adds presence</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white p-1 border border-[#E5E7EB]">
                {(['light', 'medium'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    data-haptic="select"
                    disabled={!settings.hapticsEnabled}
                    onClick={() => settings.setHapticsStrength(level)}
                    className={cn(
                      'min-h-[32px] rounded-full px-3 text-xs font-extrabold capitalize transition-colors disabled:opacity-50',
                      settings.hapticsStrength === level
                        ? 'bg-[#101828] text-white'
                        : 'text-[#6B7280] hover:text-[#101828]',
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Sound Ticks */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Sound Ticks</p>
                <p className="text-xs text-[#6B7280]">Optional 10ms soft acoustic click (Off by default)</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundTicksEnabled}
                data-haptic="select"
                onClick={() => {
                  const next = !settings.soundTicksEnabled;
                  if (next) preloadTickAudio();
                  settings.setSoundTicksEnabled(next);
                }}
                className={cn(
                  'min-h-[38px] min-w-[74px] rounded-full px-3 text-xs font-extrabold transition-colors',
                  settings.soundTicksEnabled
                    ? 'bg-[#FFD400] text-[#101828]'
                    : 'bg-[#E5E7EB] text-[#6B7280]',
                )}
              >
                {settings.soundTicksEnabled ? 'On' : 'Off'}
              </button>
            </div>

            {/* Reduce Motion Override */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Reduce Motion</p>
                <p className="text-xs text-[#6B7280]">Keep page curtains &amp; smooth scroll minimal</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white p-1 border border-[#E5E7EB]">
                {(
                  [
                    { id: 'system', label: 'System' },
                    { id: 'reduce', label: 'Reduced' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    data-haptic="select"
                    onClick={() => settings.setReduceMotionOverride(mode.id)}
                    className={cn(
                      'min-h-[32px] rounded-full px-3 text-xs font-extrabold transition-colors',
                      settings.reduceMotionOverride === mode.id
                        ? 'bg-[#101828] text-white'
                        : 'text-[#6B7280] hover:text-[#101828]',
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Performance Tier (90fps Engine) */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Performance Tier</p>
                <p className="text-xs text-[#6B7280]">
                  Active:{' '}
                  <strong className="capitalize text-[#101828]">
                    {settings.perfMode === 'auto' ? `Auto (${activePerfTier})` : activePerfTier}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#E5E7EB] bg-white p-1">
                {(['auto', 'full', 'balanced', 'lite'] as PerfMode[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    data-haptic="select"
                    onClick={() => {
                      settings.setPerfMode(tier);
                      syncHtmlPerfAttribute();
                    }}
                    className={cn(
                      'min-h-[32px] rounded-full px-2.5 text-xs font-extrabold capitalize transition-colors',
                      settings.perfMode === tier
                        ? 'bg-[#FFD400] text-[#101828]'
                        : 'text-[#6B7280] hover:text-[#101828]',
                    )}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Offline Mode & Storage Controls */}
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-[#101828]" />
              <h2 className="text-lg font-extrabold text-[#101828]">Offline Mode &amp; Storage</h2>
            </div>
            {pwa.offlineReady && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#12B76A]/15 px-3 py-1 text-xs font-extrabold text-[#101828]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#12B76A]" />
                Ready offline
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#6B7280]">
            Keep prompts, Band 8 answers, and up to {MAX_RECORDINGS} voice recordings stored on this
            device in IndexedDB.
          </p>

          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3.5">
              <div>
                <p className="text-sm font-extrabold text-[#101828]">Offline Bundle</p>
                <p className="text-xs text-[#6B7280]">
                  {pwa.offlineReadyAt
                    ? `Last synced ${new Date(pwa.offlineReadyAt).toLocaleDateString()}`
                    : 'Pre-cache routes for zero-signal practice'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {pwa.cachingProgress !== null && (
                  <ProgressRing
                    progress={pwa.cachingProgress / 100}
                    size={42}
                    strokeWidth={4}
                    label={`${pwa.cachingProgress}%`}
                  />
                )}
                <button
                  type="button"
                  data-haptic="select"
                  disabled={pwa.cachingProgress !== null}
                  onClick={() => void handleDownloadOffline()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFD400] px-4 text-xs font-extrabold text-[#101828] hover:bg-[#f2c800] disabled:opacity-60"
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>
                    {pwa.cachingProgress !== null
                      ? 'Caching...'
                      : pwa.offlineReady
                        ? 'Refresh Offline Cache'
                        : 'Download for offline'}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FAFAFA] px-4 py-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#6B7280]">
                  Saved Recordings
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-[#101828]">
                  {recStats.count} / {MAX_RECORDINGS}
                </p>
                <p className="text-xs text-[#6B7280]">{formatBytes(recStats.totalBytes)} audio</p>
              </div>

              <div className="rounded-2xl bg-[#FAFAFA] px-4 py-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#6B7280]">
                  Device Storage
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-[#101828]">
                  {formatBytes(storageInfo.usageBytes)}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {storageInfo.persisted ? 'Persistent storage active' : 'Standard browser quota'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                data-haptic="warning"
                disabled={recStats.count === 0}
                onClick={() => void handleClearRecordings()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-bold text-[#D92D20] hover:border-[#D92D20] disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear recordings ({recStats.count})</span>
              </button>

              {!pwa.isInstalled && (pwa.isInstallable || pwa.isIOS) && (
                <button
                  type="button"
                  data-haptic="success"
                  onClick={() => {
                    if (pwa.isInstallable) {
                      void pwa.installApp();
                    } else {
                      setFeedback({
                        ok: true,
                        text: 'In Safari, tap Share then "Add to Home Screen" to install.',
                      });
                    }
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#101828] px-4 text-xs font-extrabold text-white hover:bg-[#344054]"
                >
                  {pwa.isIOS ? <Share className="h-3.5 w-3.5 text-[#FFD400]" /> : <Download className="h-3.5 w-3.5 text-[#FFD400]" />}
                  <span>{pwa.isIOS ? 'iOS Install Tip' : 'Install App'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Weak Words Review */}
      <section className="mt-10 rounded-3xl bg-white p-6 inner-highlight card-shadow">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold text-[#101828]">
            Flagged Weak Words ({weakWords.length})
          </h2>
          <Link
            to="/vocabulary?tab=weak"
            className="text-xs font-extrabold text-[#101828] underline decoration-[#FFD400] decoration-2"
          >
            Practice Weak List →
          </Link>
        </div>

        {weakWords.length === 0 ? (
          <p className="mt-3 text-sm text-[#6B7280]">
            No weak words right now. Flag difficult Band 8 phrases in the Vocabulary Lab to build a
            focused revision deck.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {weakWords.slice(0, 8).map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3"
              >
                <div>
                  <p className="font-bn text-sm font-bold text-[#101828]">{w.meaning}</p>
                  <p className="text-xs font-semibold text-[#6B7280]">
                    {w.b6} → <strong className="text-[#101828]">{w.b8}</strong>
                  </p>
                </div>
                <Link
                  to={`/vocabulary/${w.topicSlug}`}
                  className="text-xs font-extrabold text-[#101828] underline"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mock Test History */}
      {progress.mockHistory.length > 0 && (
        <section className="mt-8 rounded-3xl bg-white p-6 inner-highlight card-shadow">
          <h2 className="text-xl font-extrabold text-[#101828]">Recent Mock Exam Runs</h2>
          <div className="mt-4 space-y-2.5">
            {progress.mockHistory.map((run, i) => (
              <div
                key={`${run.date}-${i}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3 text-xs font-bold"
              >
                <span>{new Date(run.date).toLocaleDateString()}</span>
                <span>Duration: {formatTimer(run.durationSec)}</span>
                <span className="rounded-full bg-[#FFD400] px-2.5 py-0.5 text-[#101828]">
                  Self Band {run.selfRating.toFixed(1)}
                </span>
                <Link
                  to={`/speaking/part-2/card/${run.p2Id}`}
                  className="text-[#101828] underline"
                >
                  Review Cue Card →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}
