import gsap from 'gsap';
import { ArrowUpRight, X } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { SECTION_THEME } from '../data/studioData';
import { SectionId } from '../types/studio';
import { NightmastCrest } from './NightmastCrest';

interface NavigationDrawerProps {
  open: boolean;
  activeSection: SectionId | null;
  onClose: () => void;
  onNavigate: (section: SectionId | null) => void;
}

const NAV_ITEMS: Array<{ id: SectionId; title: string; subtitle: string }> = [
  { id: 'about', title: 'About Us', subtitle: 'Where we shine for growing teams' },
  { id: 'services', title: 'Services', subtitle: 'Packaging, websites, branding & film' },
  { id: 'projects', title: 'Projects', subtitle: 'Lantern & Wick, Moonshiner, Ember Parlor' },
  { id: 'approach', title: 'Approach', subtitle: 'A clear path, humans on call' },
  { id: 'contact', title: 'Contact', subtitle: 'The lights are on in Hobart' },
];

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  open,
  activeSection,
  onClose,
  onNavigate,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (open) {
      gsap.fromTo(
        el,
        { x: -32, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.32, ease: 'power3.out' },
      );
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch bg-[#0d1024]/70"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="w-full max-w-md bg-[#161936] border-r border-white/15 p-7 md:p-9 flex flex-col justify-between shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <NightmastCrest size={28} />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/90">
                Nightmast Studio
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onNavigate(null);
              onClose();
            }}
            className={`w-full text-left px-4 py-3 rounded-xl mb-4 flex items-center justify-between border transition-colors cursor-pointer ${
              activeSection === null
                ? 'bg-white/12 border-white/30 text-white'
                : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="text-sm font-medium">3D Broadcast Tower</span>
            <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-white/55">
              Home
            </span>
          </button>

          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const theme = SECTION_THEME[item.id];
              const isCurrent = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${
                    isCurrent
                      ? 'border-white/35 bg-white/12'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="w-3.5 h-3.5 rounded-sm shrink-0"
                      style={{ backgroundColor: theme.cardBg }}
                    />
                    <div>
                      <div className="text-base font-medium text-white group-hover:translate-x-0.5 transition-transform">
                        {item.title}
                      </div>
                      <div className="text-xs text-white/55 mt-0.5">{item.subtitle}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/45 group-hover:text-white transition-colors" />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/55">
          <span>Hobart, Tasmania</span>
          <span className="font-mono-tabular">42.88°S · 147.33°E</span>
        </div>
      </div>
    </div>
  );
};
