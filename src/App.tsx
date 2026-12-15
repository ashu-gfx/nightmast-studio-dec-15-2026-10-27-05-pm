/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { NavigationDrawer } from './components/NavigationDrawer';
import { NightmastCanvas } from './components/NightmastCanvas';
import { SectionOverlay } from './components/SectionOverlay';
import { TowerHUD } from './components/TowerHUD';
import { SectionId } from './types/studio';
import { soundscape } from './utils/soundscape';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [spinEvent, setSpinEvent] = useState<{ seq: number; dir: 1 | -1 } | null>(null);

  useEffect(() => {
    return () => {
      soundscape.dispose();
    };
  }, []);

  const handleSelectSection = useCallback((section: SectionId, projectId?: string | null) => {
    soundscape.playSwoosh(true);
    setFocusedProjectId(projectId ?? null);
    setActiveSection(section);
  }, []);

  const handleNavigate = useCallback(
    (section: SectionId | null) => {
      if (section === null) {
        soundscape.playSwoosh(false);
        setActiveSection(null);
        setFocusedProjectId(null);
      } else {
        handleSelectSection(section);
      }
    },
    [handleSelectSection],
  );

  const handleToggleAudio = useCallback(() => {
    const next = soundscape.toggle();
    setAudioEnabled(next);
  }, []);

  const handleSpinLeft = useCallback(() => {
    soundscape.playHover();
    setSpinEvent((prev) => ({ seq: (prev?.seq ?? 0) + 1, dir: -1 }));
  }, []);

  const handleSpinRight = useCallback(() => {
    soundscape.playHover();
    setSpinEvent((prev) => ({ seq: (prev?.seq ?? 0) + 1, dir: 1 }));
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#121633] select-none">
      {/* 3D Twilight Observatory Tower Scene */}
      <NightmastCanvas
        activeSection={activeSection}
        spinEvent={spinEvent}
        onSelectSection={(sec) => handleSelectSection(sec)}
      />

      {/* Tower Framing HUD (visible when on tower) */}
      <TowerHUD
        visible={activeSection === null}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onOpenMenu={() => setMenuOpen(true)}
        onSpinLeft={handleSpinLeft}
        onSpinRight={handleSpinRight}
        onQuickExplore={(sec) => handleSelectSection(sec)}
      />

      {/* GSAP 3D Card Fly-Out & Full Interactive Section Pages */}
      <SectionOverlay
        section={activeSection}
        focusedProjectId={focusedProjectId}
        onSelectSection={handleSelectSection}
        onClose={() => {
          setActiveSection(null);
          setFocusedProjectId(null);
        }}
        onOpenMenu={() => setMenuOpen(true)}
      />

      {/* Slide-out Studio Navigation Drawer */}
      <NavigationDrawer
        open={menuOpen}
        activeSection={activeSection}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
      />
    </main>
  );
}
