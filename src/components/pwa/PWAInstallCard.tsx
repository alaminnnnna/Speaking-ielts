import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWA } from '../../hooks/usePWA';
import { useProgress } from '../../store/useProgress';
import { Sheet } from '../ui/Sheet';

export function PWAInstallBanner() {
  const practisedCount = useProgress((s) => s.practised.length);
  const {
    isInstallable,
    isInstalled,
    isIOS,
    installPromptDismissed,
    dismissInstallPrompt,
    installApp,
  } = usePWA();
  const [showIOSSheet, setShowIOSSheet] = useState(false);

  // Appear after 2nd completed practice unless already installed or dismissed
  if (isInstalled || installPromptDismissed || practisedCount < 2) return null;
  if (!isInstallable && !isIOS) return null;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E5E7EB] bg-white px-5 py-4 inner-highlight card-shadow">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#101828] text-[#FFD400]">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-[#101828]">
              Install IELTS Studio for offline practice
            </p>
            <p className="text-xs font-medium text-[#6B7280]">
              Practice all 1,108 prompts &amp; 400 vocab cards even without mobile data.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-haptic="success"
            onClick={() => {
              if (isInstallable) {
                void installApp();
              } else {
                setShowIOSSheet(true);
              }
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FFD400] px-4 text-xs font-extrabold text-[#101828] hover:bg-[#f2c800]"
          >
            {isIOS ? <Share className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            <span>{isIOS ? 'Add to Home Screen' : 'Install App'}</span>
          </button>

          <button
            type="button"
            aria-label="Dismiss install prompt"
            onClick={dismissInstallPrompt}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FAFAFA] text-[#6B7280] hover:text-[#101828]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Sheet
        open={showIOSSheet}
        onClose={() => setShowIOSSheet(false)}
        title="Install on iPhone or iPad"
      >
        <div className="space-y-4 text-sm text-[#101828]">
          <p className="text-[#6B7280]">
            Install <strong>Alaminnna · IELTS Speaking Studio</strong> onto your Home Screen for
            full-screen offline access:
          </p>
          <ol className="space-y-2.5 rounded-2xl bg-[#FAFAFA] p-4 font-semibold">
            <li>1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</li>
            <li>2. Scroll down and choose <strong>Add to Home Screen</strong>.</li>
            <li>3. Tap <strong>Add</strong> in the top-right corner.</li>
          </ol>
          <button
            type="button"
            onClick={() => {
              setShowIOSSheet(false);
              dismissInstallPrompt();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#101828] px-5 text-sm font-extrabold text-white"
          >
            Got it
          </button>
        </div>
      </Sheet>
    </>
  );
}
