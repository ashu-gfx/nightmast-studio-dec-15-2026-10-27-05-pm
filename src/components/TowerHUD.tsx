import { ChevronLeft, ChevronRight, Maximize2, Menu, Minimize2, Volume2, VolumeX } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SectionId } from '../types/studio';

interface TowerHUDProps {
  visible: boolean;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenMenu: () => void;
  onSpinLeft: () => void;
  onSpinRight: () => void;
  onQuickExplore: (section: SectionId) => void;
}

function getHobartTime(): string {
  try {
    return new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Hobart',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
      .format(new Date())
      .toUpperCase();
  } catch {
    return '5:33 PM';
  }
}

export const TowerHUD: React.FC<TowerHUDProps> = ({
  visible,
  audioEnabled,
  onToggleAudio,
  onOpenMenu,
  onSpinLeft,
  onSpinRight,
  onQuickExplore,
}) => {
  const [hobartTime, setHobartTime] = useState<string>(getHobartTime);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHobartTime(getHobartTime());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restriction inside sandboxed iframe
    }
  };

  return (
    <div
      className={`fixed inset-0 z-20 pointer-events-none transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-5 md:px-7 md:py-6">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open studio navigation"
          className="pointer-events-auto w-10 h-10 rounded-full bg-[#1a1f3d]/80 border border-white/15 text-white/90 hover:bg-[#282f59] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Mute ambient audio' : 'Play ambient audio'}
            title={audioEnabled ? 'Sound On' : 'Sound Off'}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              audioEnabled
                ? 'bg-[#FF85D8]/25 border-[#FF85D8]/60 text-white'
                : 'bg-[#1a1f3d]/80 border-white/15 text-white/85 hover:bg-[#282f59] hover:text-white'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="w-10 h-10 rounded-full bg-[#1a1f3d]/80 border border-white/15 text-white/85 hover:bg-[#282f59] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Bottom Telemetry & Controls */}
      <div className="fixed bottom-0 inset-x-0 px-5 py-5 md:px-7 md:py-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        {/* Bottom-Left Studio Signature */}
        <div className="text-left leading-tight">
          <div className="text-[11px] font-semibold tracking-[0.22em] text-white/90 uppercase">
            NIGHTMAST STUDIO
          </div>
          <div className="font-mono-tabular text-[11px] tracking-[0.14em] text-white/55 mt-1">
            42.88°S · 147.33°E
          </div>
        </div>

        {/* Bottom-Center Interactive Spin / Explore Hints */}
        <div className="pointer-events-auto flex items-center justify-center gap-2.5 self-center">
          <div className="flex items-center rounded-full bg-[#171933]/85 border border-white/15 p-1">
            <button
              type="button"
              onClick={onSpinLeft}
              aria-label="Spin tower left"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 text-xs font-medium text-white/85 whitespace-nowrap">
              Scroll to spin
            </span>
            <button
              type="button"
              onClick={onSpinRight}
              aria-label="Spin tower right"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onQuickExplore('about')}
            className="px-4 py-2 rounded-full bg-[#171933]/85 border border-white/15 hover:bg-[#24284e] text-xs font-medium text-white/90 whitespace-nowrap transition-colors cursor-pointer"
          >
            Click to explore
          </button>
        </div>

        {/* Bottom-Right Hobart Time */}
        <div className="hidden md:block text-right leading-tight">
          <div className="font-mono-tabular text-[11px] tracking-[0.18em] text-white/90 uppercase">
            HOBART &nbsp;{hobartTime}
          </div>
          <div className="text-[11px] tracking-[0.18em] text-white/55 uppercase mt-1">
            OPEN AFTER DARK
          </div>
        </div>
      </div>
    </div>
  );
};
