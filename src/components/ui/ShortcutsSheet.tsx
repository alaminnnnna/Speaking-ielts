import { Sheet } from './Sheet';
import { Kbd } from './Kbd';
import { useUI } from '../../store/useUI';
import { useHotkeys } from '../../hooks/useHotkeys';

const SHORTCUTS = [
  { keys: ['←', '→'], desc: 'Previous or Next question' },
  { keys: ['Space'], desc: 'Start / stop recording or advance step' },
  { keys: ['B'], desc: 'Toggle Band 6 Baseline vs Band 8+ model' },
  { keys: ['L'], desc: 'Listen to question or model answer' },
  { keys: ['F'], desc: 'Bookmark / save current question' },
  { keys: ['/', '⌘K'], desc: 'Open instant search palette' },
  { keys: ['?'], desc: 'Toggle this shortcuts panel' },
];

export function ShortcutsSheet() {
  const open = useUI((s) => s.shortcutsOpen);
  const setOpen = useUI((s) => s.setShortcutsOpen);
  const commandOpen = useUI((s) => s.commandOpen);

  useHotkeys(
    (e) => {
      if (commandOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setOpen(!open);
      }
    },
    [open, commandOpen, setOpen],
  );

  return (
    <Sheet open={open} onClose={() => setOpen(false)} title="Keyboard Shortcuts">
      <div className="space-y-2.5">
        {SHORTCUTS.map((row) => (
          <div
            key={row.desc}
            className="flex items-center justify-between gap-4 rounded-2xl bg-[#FAFAFA] px-4 py-3"
          >
            <span className="text-sm font-semibold text-[#101828]">{row.desc}</span>
            <div className="flex shrink-0 items-center gap-1.5">
              {row.keys.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
