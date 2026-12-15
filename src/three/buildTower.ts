import * as THREE from 'three';
import { TOWER_PANELS } from '../data/studioData';
import { SectionId } from '../types/studio';
import {
  createContactBandTexture,
  createFlutedNormalMap,
  createMarqueeTexture,
  createMoonGlowTexture,
  createMoonTexture,
  createPanelTexture,
  paintContactBandCanvas,
  paintMarqueeCanvas,
  paintPanelCanvas,
} from './proceduralTextures';

export interface TowerPanelHandle {
  id: SectionId;
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  hoverAmount: number;
}

export interface NightmastSceneHandles {
  towerRoot: THREE.Group;
  carouselGroup: THREE.Group;
  contactBandMesh: THREE.Mesh;
  contactTexture: THREE.CanvasTexture;
  marqueeTexture: THREE.CanvasTexture;
  orbitalRings: THREE.Mesh[];
  crestGroup: THREE.Group;
  starMaterial: THREE.ShaderMaterial;
  panelHandles: TowerPanelHandle[];
  interactiveMeshes: THREE.Object3D[];
  refreshTextTextures: () => void;
  dispose: () => void;
}

function createTwilightSky(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(65, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

        vec3 horizonGlow = vec3(0.73, 0.37, 0.43); // warm sunset coral-magenta
        vec3 lowerDusk   = vec3(0.41, 0.23, 0.44); // muted plum
        vec3 midSky      = vec3(0.18, 0.17, 0.34); // twilight indigo
        vec3 zenithSky   = vec3(0.06, 0.08, 0.20); // deep midnight slate

        vec3 col = mix(horizonGlow, lowerDusk, smoothstep(0.36, 0.48, h));
        col = mix(col, midSky, smoothstep(0.47, 0.62, h));
        col = mix(col, zenithSky, smoothstep(0.60, 0.85, h));

        // Subtle dithering to prevent gradient banding
        float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
        gl_FragColor = vec4(col + dither, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.renderOrder = -10;
  return mesh;
}

function createStarfield(): { points: THREE.Points; material: THREE.ShaderMaterial } {
  const count = 260;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.08 + Math.random() * 0.9); // upper hemisphere
    const r = 46 + Math.random() * 8;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    sizes[i] = 1.6 + Math.random() * 2.8;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (38.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
        vAlpha = 0.45 + 0.55 * sin(uTime * 1.4 + aPhase);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(0.95, 0.96, 1.0, glow * vAlpha * 0.85);
      }
    `,
  });

  const points = new THREE.Points(geo, material);
  return { points, material };
}

function createCrescentMoonGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerR = 0.23;
  const innerR = 0.185;
  const offsetX = 0.085;
  const offsetY = 0.03;

  // Outer arc from top-right to bottom-right
  const steps = 40;
  const startA = -Math.PI * 0.36;
  const endA = Math.PI * 1.36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  // Inner cutout arc back to start
  const innerStartA = Math.PI * 1.24;
  const innerEndA = -Math.PI * 0.24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = innerStartA + (innerEndA - innerStartA) * t;
    const x = offsetX + Math.cos(a) * innerR;
    const y = offsetY + Math.sin(a) * innerR;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function createFourPointStarGeometry(radius = 0.055): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, radius);
  shape.quadraticCurveTo(0, 0, radius, 0);
  shape.quadraticCurveTo(0, 0, 0, -radius);
  shape.quadraticCurveTo(0, 0, -radius, 0);
  shape.quadraticCurveTo(0, 0, 0, radius);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function buildNightmastScene(
  scene: THREE.Scene,
  maxAnisotropy: number,
): NightmastSceneHandles {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Twilight Sky & Stars & Moon
  const skyMesh = createTwilightSky();
  track(skyMesh.geometry);
  track(skyMesh.material as THREE.Material);
  scene.add(skyMesh);

  const { points: stars, material: starMaterial } = createStarfield();
  track(stars.geometry);
  track(starMaterial);
  scene.add(stars);

  // Full moon upper-left
  const moonTex = track(createMoonTexture(maxAnisotropy));
  const moonGlowTex = track(createMoonGlowTexture());
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-10.5, 5.6, -18.0);

  const moonSphere = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.92, 32, 32)),
    track(
      new THREE.MeshBasicMaterial({
        map: moonTex,
        color: 0xfffcf5,
      }),
    ),
  );
  moonGroup.add(moonSphere);

  const moonGlowMat = track(
    new THREE.SpriteMaterial({
      map: moonGlowTex,
      color: 0xf4ecff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const moonGlow = new THREE.Sprite(moonGlowMat);
  moonGlow.scale.set(5.4, 5.4, 1);
  moonGroup.add(moonGlow);
  scene.add(moonGroup);

  // 2. Tower Root Group
  const towerRoot = new THREE.Group();
  towerRoot.position.set(0, -0.35, 0);
  scene.add(towerRoot);

  const flutedNormal = track(createFlutedNormalMap());
  flutedNormal.repeat.set(1, 1);

  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x26294a,
      metalness: 0.78,
      roughness: 0.34,
      normalMap: flutedNormal,
      normalScale: new THREE.Vector2(0.45, 0.1),
    }),
  );

  const trimMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b3e68,
      metalness: 0.85,
      roughness: 0.24,
    }),
  );

  const darkCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x171931,
      metalness: 0.55,
      roughness: 0.5,
    }),
  );

  // Support Stem / Column extending down into horizon
  const stemMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.76, 0.84, 8.5, 48)),
    darkMetalMat,
  );
  stemMesh.position.y = -5.85;
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  towerRoot.add(stemMesh);

  // Flared Pedestal Collar (LatheGeometry)
  const collarPoints = [
    new THREE.Vector2(0.76, -2.0),
    new THREE.Vector2(0.84, -1.78),
    new THREE.Vector2(1.28, -1.56),
    new THREE.Vector2(1.94, -1.34),
    new THREE.Vector2(2.14, -1.26),
    new THREE.Vector2(2.14, -1.20),
    new THREE.Vector2(0.76, -1.20),
  ];
  const collarGeo = track(new THREE.LatheGeometry(collarPoints, 64));
  collarGeo.computeVertexNormals();
  const collarMesh = new THREE.Mesh(collarGeo, trimMetalMat);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  towerRoot.add(collarMesh);

  // Contact US Glowing Orange Ticker Band (y = -1.20 to -0.78)
  const contactTexture = track(createContactBandTexture(maxAnisotropy));
  const contactBandMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x626262,
      map: contactTexture,
      emissiveMap: contactTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.62,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.02,
    }),
  );
  const contactBandMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.11, 2.09, 0.4, 64, 1, true)),
    contactBandMat,
  );
  contactBandMesh.position.y = -0.99;
  contactBandMesh.userData = {
    sectionId: 'contact' as SectionId,
    tooltip: 'Get in Touch',
  };
  towerRoot.add(contactBandMesh);

  // Lower deck ring separating Contact band from Carousel
  const lowerDeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.36, 2.24, 0.16, 64)),
    trimMetalMat,
  );
  lowerDeck.position.y = -0.72;
  lowerDeck.castShadow = true;
  lowerDeck.receiveShadow = true;
  towerRoot.add(lowerDeck);

  // 3. Rotating Carousel Group (Core + Structural Ribs + 4 Curved Panels)
  const carouselGroup = new THREE.Group();
  carouselGroup.position.y = 0.24;
  towerRoot.add(carouselGroup);

  const carouselCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.12, 2.12, 1.76, 64)),
    darkCoreMat,
  );
  carouselCore.castShadow = true;
  carouselCore.receiveShadow = true;
  carouselGroup.add(carouselCore);

  // 4 Vertical divider ribs between panels
  const ribGeo = track(new THREE.BoxGeometry(0.16, 1.82, 0.24));
  for (let i = 0; i < 4; i++) {
    const angle = i * (Math.PI / 2) + Math.PI / 4;
    const rib = new THREE.Mesh(ribGeo, trimMetalMat);
    rib.position.set(Math.sin(angle) * 2.18, 0, Math.cos(angle) * 2.18);
    rib.rotation.y = angle;
    carouselGroup.add(rib);
  }

  const panelHandles: TowerPanelHandle[] = [];
  const interactiveMeshes: THREE.Object3D[] = [contactBandMesh];

  const panelThetaLen = 1.24;
  const panelHeight = 1.48;
  const backingGeo = track(
    new THREE.CylinderGeometry(2.2, 2.2, panelHeight + 0.08, 40, 1, true, -panelThetaLen / 2 - 0.02, panelThetaLen + 0.04),
  );
  const screenGeo = track(
    new THREE.CylinderGeometry(2.24, 2.24, panelHeight, 40, 1, true, -panelThetaLen / 2, panelThetaLen),
  );
  const rimBarGeo = track(
    new THREE.CylinderGeometry(2.26, 2.26, 0.045, 40, 1, true, -panelThetaLen / 2 - 0.02, panelThetaLen + 0.04),
  );

  for (const panel of TOWER_PANELS) {
    const pGroup = new THREE.Group();
    pGroup.rotation.y = panel.angleRad;
    carouselGroup.add(pGroup);

    const backingMesh = new THREE.Mesh(backingGeo, darkCoreMat);
    pGroup.add(backingMesh);

    const topRim = new THREE.Mesh(rimBarGeo, trimMetalMat);
    topRim.position.y = panelHeight / 2 + 0.02;
    pGroup.add(topRim);

    const botRim = new THREE.Mesh(rimBarGeo, trimMetalMat);
    botRim.position.y = -panelHeight / 2 - 0.02;
    pGroup.add(botRim);

    const tex = track(createPanelTexture(panel, maxAnisotropy));
    const screenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x585858,
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.66,
        roughness: 0.96,
        metalness: 0.0,
        envMapIntensity: 0.02,
      }),
    );

    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.userData = {
      sectionId: panel.id,
      tooltip: panel.tooltip,
    };
    pGroup.add(screenMesh);

    interactiveMeshes.push(screenMesh);
    panelHandles.push({
      id: panel.id,
      group: pGroup,
      screenMesh,
      material: screenMat,
      hoverAmount: 0,
    });
  }

  // Upper Carousel Overhang Deck (y = 1.18)
  const upperDeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.28, 2.38, 0.16, 64)),
    trimMetalMat,
  );
  upperDeck.position.y = 1.18;
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  towerRoot.add(upperDeck);

  // 4. Upper Gallery & Neon NIGHTMAST STUDIO Marquee
  const galleryBackdrop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.78, 1.88, 0.34, 48)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x3b2c63,
        emissive: 0x623f99,
        emissiveIntensity: 0.55,
        roughness: 0.4,
      }),
    ),
  );
  galleryBackdrop.position.y = 1.4;
  towerRoot.add(galleryBackdrop);

  // Instanced vertical gallery mullions
  const mullionGeo = track(new THREE.BoxGeometry(0.05, 0.36, 0.08));
  const mullionCount = 24;
  const mullionInst = new THREE.InstancedMesh(mullionGeo, trimMetalMat, mullionCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < mullionCount; i++) {
    const a = (i / mullionCount) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 1.84, 1.4, Math.cos(a) * 1.84);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    mullionInst.setMatrixAt(i, dummy.matrix);
  }
  mullionInst.instanceMatrix.needsUpdate = true;
  mullionInst.computeBoundingSphere();
  towerRoot.add(mullionInst);

  // Glowing Lavender/Magenta NIGHTMAST STUDIO Collar Band
  const marqueeTexture = track(createMarqueeTexture(maxAnisotropy));
  const marqueeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x626262,
      map: marqueeTexture,
      emissiveMap: marqueeTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.7,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.02,
    }),
  );
  const marqueeMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.86, 1.92, 0.34, 64, 1, true)),
    marqueeMat,
  );
  marqueeMesh.position.y = 1.72;
  towerRoot.add(marqueeMesh);

  // Bright cyan-lilac neon halo rim above marquee (matches glowing horizontal ring in 00:00)
  const neonRimMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
    }),
  );
  const neonRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.94, 0.022, 12, 80)),
    neonRimMat,
  );
  neonRim.rotation.x = Math.PI / 2;
  neonRim.position.y = 1.89;
  towerRoot.add(neonRim);

  // 5. Observatory Dome Cap (LatheGeometry + Radial Ribs)
  const domePoints = [
    new THREE.Vector2(1.96, 1.89),
    new THREE.Vector2(1.86, 2.02),
    new THREE.Vector2(1.48, 2.24),
    new THREE.Vector2(0.88, 2.42),
    new THREE.Vector2(0.38, 2.52),
    new THREE.Vector2(0.24, 2.66),
    new THREE.Vector2(0.0, 2.68),
  ];
  const domeGeo = track(new THREE.LatheGeometry(domePoints, 48));
  domeGeo.computeVertexNormals();
  const domeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x353161,
      metalness: 0.76,
      roughness: 0.28,
    }),
  );
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.castShadow = true;
  towerRoot.add(domeMesh);

  // Dome apex collar ring
  const apexCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.28, 0.18, 32)),
    trimMetalMat,
  );
  apexCollar.position.y = 2.7;
  towerRoot.add(apexCollar);

  // 6. Spire Mast, Concentric Orbital Rings & Pink Crescent Moon Crest
  const mastMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.068, 1.38, 24)),
    trimMetalMat,
  );
  mastMesh.position.y = 3.44;
  towerRoot.add(mastMesh);

  // 3 Concentric Orbital Rings spinning around the mast
  const orbitalRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.65,
    }),
  );
  const orbitalSpecs = [
    { r: 0.84, tiltX: Math.PI / 2 - 0.14, tiltZ: 0.06 },
    { r: 1.12, tiltX: Math.PI / 2 + 0.12, tiltZ: -0.09 },
    { r: 1.42, tiltX: Math.PI / 2 - 0.05, tiltZ: 0.11 },
  ];
  const orbitalRings: THREE.Mesh[] = [];
  for (const spec of orbitalSpecs) {
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(spec.r, 0.0085, 10, 96)),
      orbitalRingMat,
    );
    ring.position.y = 3.68;
    ring.rotation.x = spec.tiltX;
    ring.rotation.z = spec.tiltZ;
    towerRoot.add(ring);
    orbitalRings.push(ring);
  }

  // Pink Crescent Moon + 4-Point Star Crest at Apex
  const crestGroup = new THREE.Group();
  crestGroup.position.y = 4.22;
  towerRoot.add(crestGroup);

  const crestMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xff85d8,
      emissive: new THREE.Color(0xff4fc3),
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.1,
    }),
  );

  const crescentMesh = new THREE.Mesh(track(createCrescentMoonGeometry()), crestMat);
  crestGroup.add(crescentMesh);

  const crestStarMesh = new THREE.Mesh(track(createFourPointStarGeometry(0.055)), crestMat);
  crestStarMesh.position.set(0.11, 0.05, 0.02);
  crestGroup.add(crestStarMesh);

  // Soft pink halo sprite behind crest
  const crestHaloMat = track(
    new THREE.SpriteMaterial({
      map: moonGlowTex,
      color: 0xff77d4,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const crestHalo = new THREE.Sprite(crestHaloMat);
  crestHalo.scale.set(1.45, 1.45, 1);
  crestGroup.add(crestHalo);

  return {
    towerRoot,
    carouselGroup,
    contactBandMesh,
    contactTexture,
    marqueeTexture,
    orbitalRings,
    crestGroup,
    starMaterial,
    panelHandles,
    interactiveMeshes,
    refreshTextTextures: () => {
      for (let i = 0; i < panelHandles.length; i++) {
        const panelConfig = TOWER_PANELS[i];
        const tex = panelHandles[i].material.map as THREE.CanvasTexture | null;
        if (tex && tex.image instanceof HTMLCanvasElement) {
          paintPanelCanvas(tex.image, panelConfig);
          tex.needsUpdate = true;
        }
      }
      if (contactTexture.image instanceof HTMLCanvasElement) {
        paintContactBandCanvas(contactTexture.image);
        contactTexture.needsUpdate = true;
      }
      if (marqueeTexture.image instanceof HTMLCanvasElement) {
        paintMarqueeCanvas(marqueeTexture.image);
        marqueeTexture.needsUpdate = true;
      }
    },
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
