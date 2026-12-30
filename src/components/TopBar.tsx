import {Plus, Settings} from 'lucide-react';
import type {Translations} from '../i18n';
import type {ViewTab} from '../types';

interface TopBarProps {
  activeView: ViewTab;
  t: Translations;
  onSelectView: (view: ViewTab) => void;
  onNewApplication: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  activeView,
  t,
  onSelectView,
  onNewApplication,
  onOpenSettings,
}: TopBarProps) {
  const navItems: {id: ViewTab; label: string}[] = [
    {id: 'active', label: t.nav.active},
    {id: 'library', label: t.nav.documents},
    {id: 'progress', label: t.nav.progress},
  ];

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-[#360A17]/90 dark:bg-[#120308]/92 backdrop-blur-md border-b border-white/14 transition-colors">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: High-fashion Cormorant Garamond wordmark */}
          <button
            type="button"
            onClick={() => onSelectView('active')}
            className="font-display text-[1.9rem] sm:text-[2.1rem] font-semibold italic tracking-[-0.01em] text-[#FFF4F5] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#F4B8C8] transition-colors leading-none"
          >
            Ace Apply
          </button>

          {/* Zone 2: Clean ivory navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-9"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-[#E7C6CE] font-medium hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[#F7C7D2] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Settings button + crisp high-contrast Ivory CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.nav.settings}
              title={t.nav.settings}
              className="p-2.5 rounded-full border border-white/20 bg-white/8 text-[#F7DCE2] hover:text-white hover:bg-white/18 hover:border-white/40 transition-colors cursor-pointer shrink-0"
            >
              <Settings className="w-4 h-4" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={onNewApplication}
              className="cta-ivory inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2.4} />
              <span className="hidden sm:inline">{t.nav.newApplication}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden sticky top-16 z-20 h-11 bg-[#360A17]/95 dark:bg-[#120308]/95 backdrop-blur-md border-b border-white/12 px-5 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative h-full px-3 flex items-center text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-white font-semibold' : 'text-[#E7C6CE] font-medium'
              }`}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute left-2 right-2 bottom-0 h-[2px] rounded-full bg-[#F7C7D2] transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
