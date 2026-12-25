import {
  Building2,
  Lightbulb,
  MoreHorizontal,
  Palette,
  Ruler,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { MobileNavTab } from '@/src/types/configurator';

const NAV_ITEMS: Array<{
  id: Exclude<MobileNavTab, 'none'>;
  Icon: typeof SlidersHorizontal;
}> = [
  { id: 'design', Icon: SlidersHorizontal },
  { id: 'environment', Icon: Building2 },
  { id: 'branding', Icon: Type },
  { id: 'materials', Icon: Palette },
  { id: 'lighting', Icon: Lightbulb },
  { id: 'scale', Icon: Ruler },
  { id: 'more', Icon: MoreHorizontal },
];

export function MobileBottomNav() {
  const mobileNavTab = useConfiguratorStore((s) => s.mobileNavTab);
  const setMobileNavTab = useConfiguratorStore((s) => s.setMobileNavTab);
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const envEnabled = useConfiguratorStore((s) => s.environment.enabled);
  const brandingCount = useConfiguratorStore((s) => s.config.branding?.length ?? 0);
  const { t } = useTranslation();

  return (
    <nav
      aria-label="Mobile configurator navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-sidebar)] border-t border-[var(--border-default)] pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.18)]"
    >
      <div className="grid grid-cols-7 h-14">
        {NAV_ITEMS.map(({ id, Icon }) => {
          const active = mobileNavTab === id;
          const label = t.workspace.mobileNav[id];
          const showBadge =
            (id === 'more' && Boolean(selectedPart)) ||
            (id === 'branding' && brandingCount > 0) ||
            (id === 'environment' && envEnabled);

          return (
            <button
              key={id}
              type="button"
              onClick={() => setMobileNavTab(active ? 'none' : id)}
              aria-pressed={active}
              className={`relative flex flex-col items-center justify-center gap-1 px-0.5 min-h-[44px] transition-colors ${
                active
                  ? 'text-[var(--accent)] bg-[var(--bg-active)]/70'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-2 h-0.5 bg-[var(--accent)] rounded-b" />
              )}
              <span className="relative">
                <Icon className="w-4.5 h-4.5" />
                {showBadge && (
                  <span className="absolute -top-0.5 -end-1 w-2 h-2 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-sidebar)]" />
                )}
              </span>
              <span className="text-[10px] font-medium leading-none truncate max-w-full">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
