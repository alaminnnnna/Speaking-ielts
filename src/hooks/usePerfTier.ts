import { useEffect, useState } from 'react';
import { getActivePerfTier, subscribePerfTier, syncHtmlPerfAttribute, type PerfTier } from '../lib/perf';
import { useSettings } from '../store/useSettings';

export function usePerfTier(): PerfTier {
  const perfMode = useSettings((s) => s.perfMode);
  const autoPerfTier = useSettings((s) => s.autoPerfTier);
  const reduceMotionOverride = useSettings((s) => s.reduceMotionOverride);
  const [tier, setTier] = useState<PerfTier>(() => getActivePerfTier());

  useEffect(() => {
    setTier(syncHtmlPerfAttribute());
    return subscribePerfTier((next) => setTier(next));
  }, [perfMode, autoPerfTier, reduceMotionOverride]);

  return tier;
}
