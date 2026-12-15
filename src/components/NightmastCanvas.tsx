import gsap from 'gsap';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { TOWER_PANELS } from '../data/studioData';
import { buildNightmastScene } from '../three/buildTower';
import { SectionId } from '../types/studio';
import { soundscape } from '../utils/soundscape';

interface NightmastCanvasProps {
  activeSection: SectionId | null;
  spinEvent: { seq: number; dir: 1 | -1 } | null;
  onSelectSection: (section: SectionId) => void;
}

interface HoverTooltipState {
  visible: boolean;
  label: string;
  x: number;
  y: number;
}

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export const NightmastCanvas: React.FC<NightmastCanvasProps> = ({
  activeSection,
  spinEvent,
  onSelectSection,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeSectionRef = useRef<SectionId | null>(activeSection);
  const onSelectRef = useRef(onSelectSection);
  const cameraRigRef = useRef<{
    camOffsetX: number;
    camOffsetZ: number;
    lookOffsetX: number;
    targetAngle: number;
    currentAngle: number;
  }>({
    camOffsetX: 0,
    camOffsetZ: 0,
    lookOffsetX: 0,
    targetAngle: 0.06,
    currentAngle: 0.06,
  });

  const [tooltip, setTooltip] = useState<HoverTooltipState>({
    visible: false,
    label: '',
    x: 0,
    y: 0,
  });
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    activeSectionRef.current = activeSection;
    const rig = cameraRigRef.current;

    if (activeSection) {
      setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      const matchedPanel = TOWER_PANELS.find((p) => p.id === activeSection);
      if (matchedPanel) {
        // Rotate carousel smoothly toward clicked/selected panel while camera pans slightly
        const twoPi = Math.PI * 2;
        const desired = -matchedPanel.angleRad;
        const diff = ((((desired - rig.targetAngle) % twoPi) + Math.PI * 3) % twoPi) - Math.PI;
        gsap.to(rig, {
          targetAngle: rig.targetAngle + diff,
          duration: 1.0,
          ease: 'power3.out',
        });
      }
      gsap.to(rig, {
        camOffsetX: 2.35,
        camOffsetZ: -1.65,
        lookOffsetX: 1.9,
        duration: 0.95,
        ease: 'power3.inOut',
      });
    } else {
      gsap.to(rig, {
        camOffsetX: 0,
        camOffsetZ: 0,
        lookOffsetX: 0,
        duration: 0.9,
        ease: 'power3.out',
      });
    }
  }, [activeSection]);

  useEffect(() => {
    if (!spinEvent) return;
    gsap.to(cameraRigRef.current, {
      targetAngle: cameraRigRef.current.targetAngle + spinEvent.dir * (Math.PI / 2),
      duration: 0.85,
      ease: 'power3.out',
    });
  }, [spinEvent]);

  useEffect(() => {
    onSelectRef.current = onSelectSection;
  }, [onSelectSection]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x31234a, 0.011);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 140);
    camera.position.set(0, 0.35, 9.8);
    camera.lookAt(0, 0.55, 0);

    // Mandatory studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Calibrated twilight studio lighting rig (keeps metallic depth without washing out screen text)
    const hemiLight = new THREE.HemisphereLight(0x8ea8ff, 0x7b3e5b, 0.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe8d6, 0.78);
    keyLight.position.set(-7, 9, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc084fc, 0.55);
    rimLight.position.set(7, 5, -6);
    scene.add(rimLight);

    const orangeBounce = new THREE.PointLight(0xff6b35, 0.75, 7.5, 1.8);
    orangeBounce.position.set(0, -2.15, 3.4);
    scene.add(orangeBounce);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const handles = buildNightmastScene(scene, maxAnisotropy);

    // Ensure canvas text redraws once web fonts finish loading
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          handles.refreshTextTextures();
        }
      });
    }

    // Post-processing bloom on hardware GPU only (high threshold so only neon crest blooms, never text)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.5, 0.94);
      composer.addPass(bloomPass);
      renderer.compile(scene, camera);
    }

    // Interaction state
    let pointerNormX = 0;
    let pointerNormY = 0;
    let isPointerDown = false;
    let dragMoved = false;
    let dragStartX = 0;
    let lastDragX = 0;
    let hoveredSection: SectionId | null = null;
    let lastRaycastTime = 0;

    const updateMouseNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNormX = _mouse.x;
      pointerNormY = _mouse.y;
    };

    const performRaycast = (clientX: number, clientY: number) => {
      if (activeSectionRef.current) {
        if (hoveredSection) {
          hoveredSection = null;
          renderer.domElement.style.cursor = 'default';
          setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
        return;
      }

      updateMouseNDC(clientX, clientY);
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(handles.interactiveMeshes, false);

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const secId = hitObj.userData.sectionId as SectionId;
        const tipLabel = hitObj.userData.tooltip as string;
        if (hoveredSection !== secId) {
          hoveredSection = secId;
          soundscape.playHover();
        }
        renderer.domElement.style.cursor = 'pointer';
        setTooltip({
          visible: true,
          label: tipLabel,
          x: clientX,
          y: clientY,
        });
      } else {
        if (hoveredSection !== null) {
          hoveredSection = null;
          setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
        renderer.domElement.style.cursor = isPointerDown ? 'grabbing' : 'grab';
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (activeSectionRef.current) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      cameraRigRef.current.targetAngle += delta * 0.0024;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (activeSectionRef.current) return;
      isPointerDown = true;
      dragMoved = false;
      dragStartX = e.clientX;
      lastDragX = e.clientX;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isPointerDown && !activeSectionRef.current) {
        const dx = e.clientX - lastDragX;
        lastDragX = e.clientX;
        if (Math.abs(e.clientX - dragStartX) > 6) {
          dragMoved = true;
        }
        cameraRigRef.current.targetAngle += dx * 0.0075;
      }

      const now = performance.now();
      if (now - lastRaycastTime >= 32) {
        lastRaycastTime = now;
        performRaycast(e.clientX, e.clientY);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (!dragMoved && !activeSectionRef.current) {
        updateMouseNDC(e.clientX, e.clientY);
        _raycaster.setFromCamera(_mouse, camera);
        const hits = _raycaster.intersectObjects(handles.interactiveMeshes, false);
        if (hits.length > 0) {
          const secId = hits[0].object.userData.sectionId as SectionId;
          onSelectRef.current(secId);
        }
      }
      performRaycast(e.clientX, e.clientY);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (activeSectionRef.current) return;
      if (e.key === 'ArrowRight') {
        cameraRigRef.current.targetAngle += Math.PI / 2;
      } else if (e.key === 'ArrowLeft') {
        cameraRigRef.current.targetAngle -= Math.PI / 2;
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer && bloomPass) {
        composer.setSize(w, h);
        bloomPass.resolution.set(w, h);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);

    // Animation Loop
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const rig = cameraRigRef.current;

      // Gentle ambient drift when idle on tower
      if (!isPointerDown && !activeSectionRef.current && !hoveredSection) {
        rig.targetAngle += delta * 0.045;
      }

      // Exponential damping for carousel spin
      rig.currentAngle = THREE.MathUtils.damp(rig.currentAngle, rig.targetAngle, 6.5, delta);
      handles.carouselGroup.rotation.y = rig.currentAngle;

      // Continuous ticker marquee UV scroll
      handles.contactTexture.offset.x = (elapsed * 0.035) % 1;
      handles.marqueeTexture.offset.x = (-elapsed * 0.015) % 1;

      // Orbital rings spin around apex mast
      handles.orbitalRings[0].rotation.z = elapsed * 0.38;
      handles.orbitalRings[1].rotation.z = -elapsed * 0.26;
      handles.orbitalRings[2].rotation.z = elapsed * 0.18;

      // Subtle crest float & twinkle
      handles.crestGroup.position.y = 4.22 + Math.sin(elapsed * 1.6) * 0.035;
      handles.crestGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.24;
      handles.starMaterial.uniforms.uTime.value = elapsed;

      // Panel hover elevation & emissive boost
      for (const pHandle of handles.panelHandles) {
        const targetHover = hoveredSection === pHandle.id ? 1 : 0;
        pHandle.hoverAmount = THREE.MathUtils.damp(pHandle.hoverAmount, targetHover, 9, delta);
        const radialScale = 1 + pHandle.hoverAmount * 0.042;
        pHandle.group.scale.set(radialScale, 1 + pHandle.hoverAmount * 0.02, radialScale);
        pHandle.material.emissiveIntensity = 0.66 + pHandle.hoverAmount * 0.12;
      }

      // Subtle mouse parallax + GSAP section offset
      const parallaxX = activeSectionRef.current ? 0 : pointerNormX * 0.28;
      const parallaxY = activeSectionRef.current ? 0 : pointerNormY * 0.16;

      // Adjust camera distance slightly for narrow viewports so tower never clips
      const aspect = camera.aspect || 1.6;
      const responsiveZ = aspect < 1.15 ? 12.2 : 9.8;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        parallaxX + rig.camOffsetX,
        6,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.35 + parallaxY, 6, delta);
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        responsiveZ + rig.camOffsetZ,
        6,
        delta,
      );
      camera.lookAt(rig.lookOffsetX, 0.55, 0);

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('webglcontextlost', onContextLost);

      handles.dispose();
      envTarget.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />

      {/* Fallback when WebGL is unavailable */}
      {webglUnavailable && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
          style={{
            background: 'linear-gradient(180deg, #101733 0%, #2B2A52 45%, #5C3B69 78%, #A65564 100%)',
          }}
        >
          <p className="text-sm uppercase tracking-[0.2em] text-white/75 mb-3">
            Nightmast Studio · Hobart
          </p>
          <h1 className="font-display-italic text-4xl text-white mb-6">
            Open After Dark
          </h1>
          <div className="flex flex-wrap justify-center gap-3">
            {TOWER_PANELS.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectSection(p.id)}
                className="px-5 py-2.5 rounded-full text-sm font-medium transition-transform hover:scale-105 cursor-pointer"
                style={{ backgroundColor: p.bgColor, color: p.inkColor }}
              >
                {p.title}
              </button>
            ))}
            <button
              onClick={() => onSelectSection('contact')}
              className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#FF733F] text-[#1A110B] cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      )}

      {/* Floating Cursor Hover Tooltip matching 00:03 & 00:06 */}
      {tooltip.visible && !activeSection && (
        <div
          className="fixed z-30 pointer-events-none px-4 py-2 rounded-xl bg-white text-[#141619] text-xs font-medium shadow-lg whitespace-nowrap transition-opacity duration-150"
          style={{
            left: `${tooltip.x + 16}px`,
            top: `${tooltip.y - 36}px`,
          }}
        >
          {tooltip.label}
        </div>
      )}
    </div>
  );
};
