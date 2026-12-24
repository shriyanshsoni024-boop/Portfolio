import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Exact vertical plane where the Victus rear rubber foot rests cleanly. */
export const DESK_SURFACE_Y = -0.082;

interface ManagedMaterial {
  readonly material: THREE.Material & { opacity: number; transparent: boolean };
  readonly baseOpacity: number;
  readonly isSolid: boolean;
}

export interface DeskSceneHandle {
  readonly group: THREE.Group;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

function seededRand(seedInit: number): () => number {
  let seed = seedInit;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function createDeskSurfaceCanvas(width = 1024, height = 512): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Deep architectural matte graphite surface with soft radial depth vignette
  const baseGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    width * 0.06,
    width * 0.5,
    height * 0.5,
    width * 0.68
  );
  baseGrad.addColorStop(0, "#23272E");
  baseGrad.addColorStop(0.55, "#1B1E24");
  baseGrad.addColorStop(1, "#13151A");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  const rand = seededRand(8801);

  // Subtle horizontal fine-grain architectural laminate/wood-ash hint
  for (let i = 0; i < 1800; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 36 + rand() * 190;
    const alpha = 0.008 + rand() * 0.016;
    ctx.strokeStyle =
      rand() > 0.48
        ? `rgba(215, 226, 234, ${alpha})`
        : `rgba(0, 0, 0, ${alpha * 1.4})`;
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  // Ultra-fine matte mineral micro-speckle
  for (let i = 0; i < 9000; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(220, 230, 238, ${0.01 + rand() * 0.018})`
      : `rgba(0, 0, 0, ${0.015 + rand() * 0.025})`;
    ctx.fillRect(x, y, 1.1, 1.1);
  }

  return canvas;
}

function createDeskRoughnessCanvas(width = 512, height = 256): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "rgb(220, 220, 220)";
  ctx.fillRect(0, 0, width, height);

  const rand = seededRand(9923);
  for (let i = 0; i < 1600; i++) {
    const y = rand() * height;
    const x = rand() * width;
    const v = 198 + Math.floor(rand() * 42);
    ctx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    ctx.fillRect(x, y, 22 + rand() * 90, 1 + rand() * 1.5);
  }
  return canvas;
}

function createSpeckledCeramicCanvas(width = 256, height = 256): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#292D34";
  ctx.fillRect(0, 0, width, height);

  const rand = seededRand(3137);
  // Subtle wheel-thrown horizontal tonal variation
  for (let y = 0; y < height; y += 2) {
    const a = 0.01 + rand() * 0.022;
    ctx.fillStyle =
      rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.3})`;
    ctx.fillRect(0, y, width, 1.4);
  }
  // Fine stoneware speckles
  for (let i = 0; i < 1200; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.5 + rand() * 0.9;
    ctx.fillStyle =
      rand() > 0.42
        ? `rgba(18, 20, 24, ${0.22 + rand() * 0.25})`
        : `rgba(195, 206, 214, ${0.12 + rand() * 0.16})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function createFlutedHolderCanvas(width = 256, height = 256): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#20242B";
  ctx.fillRect(0, 0, width, height);

  const rand = seededRand(5519);
  for (let i = 0; i < 1000; i++) {
    const y = rand() * height;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(255,255,255,${0.012 + rand() * 0.018})`
        : `rgba(0,0,0,${0.016 + rand() * 0.024})`;
    ctx.fillRect(0, y, width, 1);
  }
  return canvas;
}

function createSoftRadialShadowCanvas(
  size = 256,
  innerAlpha = 0.62,
  midAlpha = 0.24
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, size * 0.06, c, c, size * 0.48);
  grad.addColorStop(0, `rgba(0, 0, 0, ${innerAlpha})`);
  grad.addColorStop(0.48, `rgba(0, 0, 0, ${midAlpha})`);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function createLaptopFootprintShadowCanvas(
  width = 512,
  height = 384
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Soft wide ambient occlusion shadow beneath base
  ctx.save();
  ctx.filter = "blur(24px)";
  ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
  ctx.beginPath();
  ctx.roundRect(74, 62, width - 148, height - 124, 34);
  ctx.fill();
  ctx.restore();

  // Tighter crisp contact shadow immediately around rubber feet footprint
  ctx.save();
  ctx.filter = "blur(8px)";
  ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
  ctx.beginPath();
  ctx.roundRect(96, 86, width - 192, height - 172, 22);
  ctx.fill();
  ctx.restore();

  return canvas;
}

/**
 * Builds a slightly curved ovate botanical leaf blade with a natural center fold
 * (midrib crease) and tapered tip so foliage reads as sculpted 3D leaves.
 */
function createSculptedLeafGeometry(
  length: number,
  maxWidth: number,
  arch: number,
  fold: number
): THREE.BufferGeometry {
  const segLen = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segLen; i++) {
    const t = i / segLen;
    // Ovate leaf profile: widest around t = 0.36, softly rounded base & pointed tip
    const profile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const halfW = (maxWidth * 0.5) * profile;
    const z = t * length;
    const yArch = Math.sin(t * Math.PI) * arch - t * t * arch * 0.85;
    const yEdge = yArch + fold * profile;

    positions.push(-halfW, yEdge, z); // left edge
    positions.push(0, yArch, z); // midrib
    positions.push(halfW, yEdge, z); // right edge
  }

  for (let i = 0; i < segLen; i++) {
    const r0 = i * 3;
    const r1 = (i + 1) * 3;
    indices.push(r0, r1, r0 + 1);
    indices.push(r0 + 1, r1, r1 + 1);
    indices.push(r0 + 1, r1 + 1, r0 + 2);
    indices.push(r0 + 2, r1 + 1, r1 + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates the expanded-view desk environment:
 * - Subtle matte graphite desk surface directly beneath the laptop
 * - Small artificial desk plant on the left in a speckled stoneware pot
 * - Compact fluted charcoal pen holder on the right with four varied pens
 * - Grounded contact shadows for the laptop, pot, and pen holder
 */
export function createExpandedDeskScene(
  maxAnisotropy: number,
  useShadows: boolean
): DeskSceneHandle {
  const group = new THREE.Group();
  group.visible = false;

  const managed: ManagedMaterial[] = [];
  const textures: THREE.Texture[] = [];

  const trackMat = <T extends THREE.Material & { opacity: number; transparent: boolean }>(
    material: T,
    baseOpacity = 1,
    isSolid = true
  ): T => {
    material.opacity = 0;
    material.transparent = true;
    managed.push({ material, baseOpacity, isSolid });
    return material;
  };

  // === 1. SUBTLE GRAPHITE DESK SURFACE ===
  const deskMapTex = new THREE.CanvasTexture(createDeskSurfaceCanvas(1024, 512));
  deskMapTex.colorSpace = THREE.SRGBColorSpace;
  deskMapTex.anisotropy = maxAnisotropy;
  const deskRoughTex = new THREE.CanvasTexture(createDeskRoughnessCanvas(512, 256));
  deskRoughTex.anisotropy = maxAnisotropy;
  textures.push(deskMapTex, deskRoughTex);

  const deskW = 10.6;
  const deskD = 5.6;
  const deskH = 0.24;
  const deskCenterZ = -0.82;

  const deskTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: deskMapTex,
      roughnessMap: deskRoughTex,
      metalness: 0.08,
      roughness: 0.88,
      envMapIntensity: 0.22,
    })
  );
  const deskEdgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#15181E",
      metalness: 0.24,
      roughness: 0.62,
      envMapIntensity: 0.28,
    })
  );

  const deskSlab = new THREE.Mesh(
    new RoundedBoxGeometry(deskW, deskH, deskD, 3, 0.018),
    [deskEdgeMat, deskEdgeMat, deskTopMat, deskEdgeMat, deskEdgeMat, deskEdgeMat]
  );
  deskSlab.position.set(0, DESK_SURFACE_Y - deskH / 2, deskCenterZ);
  deskSlab.receiveShadow = useShadows;
  group.add(deskSlab);

  // Crisp grounded laptop contact shadow resting on the desk surface
  const laptopShadowTex = new THREE.CanvasTexture(
    createLaptopFootprintShadowCanvas(512, 384)
  );
  textures.push(laptopShadowTex);
  const laptopShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: laptopShadowTex,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    0.92,
    false
  );
  const laptopShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.95, 3.65),
    laptopShadowMat
  );
  laptopShadow.rotation.x = -Math.PI / 2;
  laptopShadow.position.set(0, DESK_SURFACE_Y + 0.002, 0.02);
  laptopShadow.renderOrder = 1;
  group.add(laptopShadow);

  // Shared soft radial shadow texture for the two desk props
  const propShadowTex = new THREE.CanvasTexture(
    createSoftRadialShadowCanvas(256, 0.72, 0.28)
  );
  textures.push(propShadowTex);

  // === 2. SMALL ARTIFICIAL PLANT (LEFT) ===
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-2.26, DESK_SURFACE_Y, -1.16);
  group.add(plantGroup);

  const plantShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: propShadowTex,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    0.85,
    false
  );
  const plantShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.86),
    plantShadowMat
  );
  plantShadow.rotation.x = -Math.PI / 2;
  plantShadow.position.set(0.03, 0.0025, 0.03);
  plantShadow.renderOrder = 1;
  plantGroup.add(plantShadow);

  const ceramicTex = new THREE.CanvasTexture(createSpeckledCeramicCanvas(256, 256));
  ceramicTex.colorSpace = THREE.SRGBColorSpace;
  ceramicTex.anisotropy = maxAnisotropy;
  textures.push(ceramicTex);

  const potMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: ceramicTex,
      metalness: 0.04,
      roughness: 0.9,
      bumpMap: ceramicTex,
      bumpScale: 0.006,
      clearcoat: 0.035,
      clearcoatRoughness: 0.72,
      envMapIntensity: 0.18,
    })
  );

  // Low matching drip tray gives the planter a grounded, finished silhouette.
  const saucerProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.19, 0),
    new THREE.Vector2(0.225, 0.012),
    new THREE.Vector2(0.255, 0.04),
    new THREE.Vector2(0.25, 0.055),
    new THREE.Vector2(0.238, 0.055),
    new THREE.Vector2(0.224, 0.036),
    new THREE.Vector2(0.205, 0.02),
    new THREE.Vector2(0, 0.02),
  ];
  const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerProfile, 64), potMat);
  saucer.position.y = -0.008;
  saucer.castShadow = useShadows;
  saucer.receiveShadow = useShadows;
  plantGroup.add(saucer);

  // Smooth wheel-thrown stoneware pot silhouette (outer + beveled lip + inner wall)
  const potProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.155, 0.0),
    new THREE.Vector2(0.168, 0.015),
    new THREE.Vector2(0.205, 0.095),
    new THREE.Vector2(0.232, 0.22),
    new THREE.Vector2(0.23, 0.345),
    new THREE.Vector2(0.214, 0.425),
    new THREE.Vector2(0.204, 0.435),
    new THREE.Vector2(0.188, 0.428),
    new THREE.Vector2(0.182, 0.34),
    new THREE.Vector2(0.0, 0.34),
  ];
  const potGeo = new THREE.LatheGeometry(potProfile, 64);
  const potMesh = new THREE.Mesh(potGeo, potMat);
  potMesh.castShadow = useShadows;
  potMesh.receiveShadow = useShadows;
  plantGroup.add(potMesh);

  // Dark potting soil mound tucked inside rim
  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#1B1917",
      metalness: 0.0,
      roughness: 0.96,
      envMapIntensity: 0.1,
    })
  );
  const soilDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.182, 0.04, 28),
    soilMat
  );
  soilDisc.position.y = 0.355;
  soilDisc.receiveShadow = useShadows;
  plantGroup.add(soilDisc);

  // Subtle dark slate decorative pebbles on soil surface
  const pebbleGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const pebbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#3A3E46",
      metalness: 0.04,
      roughness: 0.78,
      envMapIntensity: 0.2,
    })
  );
  const pebbleCount = 14;
  const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
  const pRand = seededRand(4049);
  const pDummy = new THREE.Object3D();
  for (let i = 0; i < pebbleCount; i++) {
    const a = (i / pebbleCount) * Math.PI * 2 + pRand() * 0.35;
    const r = 0.045 + pRand() * 0.11;
    pDummy.position.set(Math.cos(a) * r, 0.377, Math.sin(a) * r);
    pDummy.rotation.set(pRand() * 0.4, pRand() * Math.PI, pRand() * 0.4);
    pDummy.scale.set(
      0.85 + pRand() * 0.75,
      0.45 + pRand() * 0.22,
      0.7 + pRand() * 0.65
    );
    pDummy.updateMatrix();
    pebbles.setMatrixAt(i, pDummy.matrix);
  }
  pebbles.instanceMatrix.needsUpdate = true;
  plantGroup.add(pebbles);

  // Botanical stems & sculpted muted-green waxy leaves (ZZ/ficus-inspired desk plant)
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#25382B",
      metalness: 0.0,
      roughness: 0.68,
      envMapIntensity: 0.2,
    })
  );
  const leafColors = ["#304B37", "#38563F", "#2B432F", "#42634A"];
  const leafMats = leafColors.map((hex) =>
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        metalness: 0,
        roughness: 0.64,
        clearcoat: 0.035,
        clearcoatRoughness: 0.68,
        envMapIntensity: 0.22,
        side: THREE.DoubleSide,
      })
    )
  );
  const leafGeoSmall = createSculptedLeafGeometry(0.145, 0.088, 0.018, 0.016);
  const leafGeoLarge = createSculptedLeafGeometry(0.195, 0.115, 0.025, 0.02);

  interface StemSpec {
    readonly angle: number;
    readonly baseR: number;
    readonly spread: number;
    readonly height: number;
    readonly leafPairs: number;
  }
  // Balanced organic fan; right-facing stems stay slightly shorter to preserve laptop clearance
  const stems: readonly StemSpec[] = [
    { angle: 0.12, baseR: 0.03, spread: 0.11, height: 0.56, leafPairs: 3 }, // toward right (kept tight)
    { angle: 0.85, baseR: 0.04, spread: 0.17, height: 0.63, leafPairs: 4 },
    { angle: 1.62, baseR: 0.035, spread: 0.2, height: 0.69, leafPairs: 4 },
    { angle: 2.38, baseR: 0.045, spread: 0.24, height: 0.62, leafPairs: 4 },
    { angle: 3.12, baseR: 0.04, spread: 0.22, height: 0.57, leafPairs: 3 },
    { angle: 3.88, baseR: 0.04, spread: 0.2, height: 0.66, leafPairs: 4 },
    { angle: 4.65, baseR: 0.03, spread: 0.16, height: 0.64, leafPairs: 4 },
    { angle: 5.45, baseR: 0.035, spread: 0.14, height: 0.52, leafPairs: 3 },
  ];

  const lRand = seededRand(6163);
  stems.forEach((st, si) => {
    const dx = Math.cos(st.angle);
    const dz = Math.sin(st.angle);
    const p0 = new THREE.Vector3(dx * st.baseR, 0.34, dz * st.baseR);
    const p1 = new THREE.Vector3(
      dx * (st.baseR + st.spread * 0.42),
      0.34 + st.height * 0.48,
      dz * (st.baseR + st.spread * 0.42)
    );
    const p2 = new THREE.Vector3(
      dx * (st.baseR + st.spread),
      0.34 + st.height,
      dz * (st.baseR + st.spread)
    );
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const stemGeo = new THREE.TubeGeometry(curve, 12, 0.0085, 6, false);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.castShadow = useShadows;
    plantGroup.add(stemMesh);

    const addLeafAt = (
      t: number,
      yawOffset: number,
      pitch: number,
      scale: number,
      large: boolean
    ) => {
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const baseYaw = Math.atan2(tangent.x, tangent.z);
      const mat = leafMats[(si + Math.floor(lRand() * leafMats.length)) % leafMats.length];
      const leaf = new THREE.Mesh(large ? leafGeoLarge : leafGeoSmall, mat);
      leaf.position.copy(pt);
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = baseYaw + yawOffset;
      leaf.rotation.x = pitch;
      leaf.rotation.z = (lRand() - 0.5) * 0.25;
      leaf.scale.setScalar(scale);
      leaf.castShadow = useShadows;
      leaf.receiveShadow = useShadows;
      plantGroup.add(leaf);
    };

    for (let li = 0; li < st.leafPairs; li++) {
      const t = 0.28 + (li / st.leafPairs) * 0.62;
      const sz = 0.8 + (1 - t * 0.32) * 0.35;
      const isLarge = li < 2;
      addLeafAt(t, 1.05 + lRand() * 0.25, 0.16 + lRand() * 0.22, sz, isLarge);
      addLeafAt(t, -1.05 - lRand() * 0.25, 0.16 + lRand() * 0.22, sz, isLarge);
    }
    // Crown leaf at tip of stem
    addLeafAt(1.0, (lRand() - 0.5) * 0.3, -0.05 + lRand() * 0.22, 0.86, false);
  });

  // === 3. COMPACT PEN HOLDER WITH A FEW PENS (RIGHT) ===
  const holderGroup = new THREE.Group();
  holderGroup.position.set(2.2, DESK_SURFACE_Y, -1.12);
  group.add(holderGroup);

  const holderShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: propShadowTex,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    0.85,
    false
  );
  const holderShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.78),
    holderShadowMat
  );
  holderShadow.rotation.x = -Math.PI / 2;
  holderShadow.position.set(0.03, 0.0025, 0.03);
  holderShadow.renderOrder = 1;
  holderGroup.add(holderShadow);

  const holderTex = new THREE.CanvasTexture(createFlutedHolderCanvas(256, 256));
  holderTex.colorSpace = THREE.SRGBColorSpace;
  holderTex.anisotropy = maxAnisotropy;
  textures.push(holderTex);

  const holderMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: holderTex,
      metalness: 0.46,
      roughness: 0.54,
      bumpMap: holderTex,
      bumpScale: 0.004,
      envMapIntensity: 0.34,
    })
  );
  const holderInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#111318",
      metalness: 0.3,
      roughness: 0.72,
      envMapIntensity: 0.16,
    })
  );
  const holderRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#6C7582",
      metalness: 0.64,
      roughness: 0.38,
      envMapIntensity: 0.55,
    })
  );

  // Hollow brushed-graphite metal tumbler cup via LatheGeometry
  const cupOuterProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.2, 0.0),
    new THREE.Vector2(0.212, 0.018),
    new THREE.Vector2(0.218, 0.525),
    new THREE.Vector2(0.212, 0.55),
    new THREE.Vector2(0.194, 0.55),
    new THREE.Vector2(0.188, 0.525),
    new THREE.Vector2(0.184, 0.042),
    new THREE.Vector2(0.0, 0.042),
  ];
  const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupOuterProfile, 64), holderMat);
  cupMesh.castShadow = useShadows;
  cupMesh.receiveShadow = useShadows;
  holderGroup.add(cupMesh);

  // Subtle recessed inner dark lining so interior depth reads cleanly
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.186, 0.182, 0.49, 32, 1, true),
    holderInnerMat
  );
  innerWall.position.y = 0.29;
  holderGroup.add(innerWall);

  // Restrained chamfered top rim accent ring
  const topRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.203, 0.0085, 12, 48),
    holderRimMat
  );
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.548;
  holderGroup.add(topRing);

  // 16 subtle vertical architectural ribs around lower 88% of holder for tactile detail
  const ribGeo = new RoundedBoxGeometry(0.012, 0.49, 0.008, 2, 0.003);
  const ribCount = 24;
  const ribs = new THREE.InstancedMesh(ribGeo, holderMat, ribCount);
  const rDummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * Math.PI * 2;
    rDummy.position.set(Math.sin(a) * 0.219, 0.275, Math.cos(a) * 0.219);
    rDummy.rotation.set(0, a, 0);
    rDummy.updateMatrix();
    ribs.setMatrixAt(i, rDummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  holderGroup.add(ribs);

  // Shared metal clip/band materials for pens
  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#C4CFD8",
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 0.92,
    })
  );
  const darkTipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#14171D",
      metalness: 0.35,
      roughness: 0.52,
    })
  );

  interface PenSpec {
    readonly bodyHex: string;
    readonly metalness: number;
    readonly roughness: number;
    readonly radius: number;
    readonly length: number;
    readonly leanAngle: number; // outward tilt from vertical in radians
    readonly yaw: number; // outward direction around cup circumference
    readonly baseOffset: number; // subtle base offset from cup center
    readonly clickerHex?: string;
    readonly hasGoldBand?: boolean;
  }

  // Four tastefully styled pens leaning cleanly against the inner rim
  const pens: readonly PenSpec[] = [
    {
      // Matte black technical fineliner
      bodyHex: "#181B21",
      metalness: 0.24,
      roughness: 0.44,
      radius: 0.023,
      length: 0.88,
      leanAngle: 0.34,
      yaw: 0.62,
      baseOffset: 0.028,
      clickerHex: "#AEB9C4",
    },
    {
      // Slate-blue anodized rollerball
      bodyHex: "#2A435C",
      metalness: 0.62,
      roughness: 0.3,
      radius: 0.026,
      length: 0.84,
      leanAngle: 0.31,
      yaw: -1.08,
      baseOffset: 0.024,
      clickerHex: "#C4CFD8",
    },
    {
      // Muted brushed-brass slim pen
      bodyHex: "#8F7750",
      metalness: 0.8,
      roughness: 0.28,
      radius: 0.02,
      length: 0.92,
      leanAngle: 0.36,
      yaw: 2.38,
      baseOffset: 0.028,
      hasGoldBand: true,
    },
    {
      // Matte graphite mechanical pencil / stylus
      bodyHex: "#49515E",
      metalness: 0.45,
      roughness: 0.48,
      radius: 0.021,
      length: 0.82,
      leanAngle: 0.32,
      yaw: -2.42,
      baseOffset: 0.025,
      clickerHex: "#38BDF8",
    },
  ];

  pens.forEach((p) => {
    const pen = new THREE.Group();
    // Base seated inside cup floor (y = 0.045) opposite the lean direction
    pen.position.set(
      -Math.sin(p.yaw) * p.baseOffset,
      0.045,
      -Math.cos(p.yaw) * p.baseOffset
    );
    pen.rotation.order = "YXZ";
    pen.rotation.y = p.yaw;
    pen.rotation.x = p.leanAngle;

    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: p.bodyHex,
        metalness: p.metalness,
        roughness: p.roughness,
        envMapIntensity: 0.65,
      })
    );

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(p.radius, p.radius * 0.96, p.length, 24),
      bodyMat
    );
    barrel.position.y = p.length / 2;
    barrel.castShadow = useShadows;
    pen.add(barrel);

    // Metallic cap collar band near upper third
    const bandMat = p.hasGoldBand
      ? trackMat(
          new THREE.MeshStandardMaterial({
            color: "#C4A76E",
            metalness: 0.9,
            roughness: 0.24,
          })
        )
      : chromeMat;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(p.radius * 1.045, p.radius * 1.045, 0.028, 16),
      bandMat
    );
    band.position.y = p.length * 0.78;
    pen.add(band);

    // Subtle pocket clip
    const clip = new THREE.Mesh(
      new RoundedBoxGeometry(0.011, 0.18, 0.008, 2, 0.002),
      bandMat
    );
    clip.position.set(0, p.length * 0.85, p.radius + 0.006);
    pen.add(clip);

    // Top crown / click button
    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(p.radius * 0.76, p.radius * 0.94, 0.045, 16),
      p.clickerHex
        ? trackMat(
            new THREE.MeshStandardMaterial({
              color: p.clickerHex,
              metalness: 0.62,
              roughness: 0.3,
            })
          )
        : darkTipMat
    );
    topCap.position.y = p.length + 0.018;
    pen.add(topCap);

    // Fine plunger button on top
    const plunger = new THREE.Mesh(
      new THREE.CylinderGeometry(p.radius * 0.42, p.radius * 0.44, 0.025, 12),
      chromeMat
    );
    plunger.position.y = p.length + 0.044;
    pen.add(plunger);

    holderGroup.add(pen);
  });

  const setOpacity = (opacity: number) => {
    const clamped = Math.max(0, Math.min(1, opacity));
    const visible = clamped > 0.004;
    group.visible = visible;
    if (!visible) return;

    const fullyOpaque = clamped >= 0.996;
    for (let i = 0; i < managed.length; i++) {
      const entry = managed[i];
      entry.material.opacity = entry.baseOpacity * clamped;
      if (entry.isSolid) {
        entry.material.transparent = !fullyOpaque;
      } else {
        entry.material.transparent = true;
      }
    }
  };

  const dispose = () => {
    const disposedGeo = new Set<THREE.BufferGeometry>();
    const disposedMat = new Set<THREE.Material>();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (!disposedGeo.has(obj.geometry)) {
          disposedGeo.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!disposedMat.has(m)) {
            disposedMat.add(m);
            m.dispose();
          }
        });
      }
    });
    textures.forEach((t) => t.dispose());
  };

  return { group, setOpacity, dispose };
}
