"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type JSX } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {
  PowerState,
  ScreenSectionId,
} from "@/components/portfolio/laptop-screen";
import { CONTACT_CHANNELS, SITE_META } from "@/lib/portfolio-data";
import {
  buildVictusKeySpecs,
  createBackLidCanvas,
  createBottomPanelCanvas,
  createBrushedBumpCanvas,
  createBrushedMetalCanvas,
  createDeckTextures,
  createRoughnessCanvas,
  drawScreenCanvas,
  getScreenHitRegions,
  SCREEN_CANVAS_H,
  SCREEN_CANVAS_W,
} from "@/lib/victus-textures";

interface Victus3DViewerProps {
  readonly isExpanded: boolean;
  readonly isVisible: boolean;
  readonly powerState: PowerState;
  readonly activeSection: ScreenSectionId;
  readonly terminalInput: string;
  readonly terminalStatus: string;
  readonly pressedKeyCode: string | null;
  readonly onActivate: () => void;
  readonly onBackdropClick: () => void;
  readonly onSelectSection: (section: ScreenSectionId) => void;
  readonly onPowerToggle: () => void;
  readonly onKeyPress: (code: string) => void;
  readonly onTrackpadClick: () => void;
  readonly onWebGLUnavailable: () => void;
}

/** Frame-rate-independent exponential smoothing helper. */
function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Neutral studio PMREM environment using broad softboxes so brushed graphite
 * metal and satin glass reflect naturally without harsh hotspots or colored haze.
 */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#101318");

  const panelGeo = new THREE.PlaneGeometry(1, 1);
  const materials: THREE.Material[] = [];
  const addPanel = (
    color: string,
    intensity: number,
    pos: [number, number, number],
    rot: [number, number, number],
    scale: [number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    materials.push(mat);
    const m = new THREE.Mesh(panelGeo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    envScene.add(m);
  };

  // Broad neutral softboxes (no harsh pinpoints, no colored wall flood)
  addPanel("#F4F6F9", 1.35, [0, 7.2, 2.2], [Math.PI / 2, 0, 0], [14, 7]);
  addPanel("#DDE5EC", 1.0, [-5.5, 4.0, -7], [0, 0.45, 0], [12, 3.8]);
  addPanel("#CBD5E1", 0.65, [5.5, 2.8, 3], [0, -Math.PI / 2.2, 0], [9, 3.5]);
  addPanel("#94A3B8", 0.42, [0, 1.4, 7], [0, 0, 0], [11, 3.5]);
  addPanel("#1E293B", 0.35, [0, -4, 0], [-Math.PI / 2, 0, 0], [14, 14]);

  const rt = pmrem.fromScene(envScene, 0.06);
  panelGeo.dispose();
  materials.forEach((m) => m.dispose());
  pmrem.dispose();
  return rt.texture;
}

/**
 * Single continuous Three.js HP Victus 16 instance with frame-rate-independent
 * damped motion, refined brushed-graphite PBR materials, restrained keyboard
 * lighting, distinct 360° back/sides/underside, and direct 3D raycasting.
 */
export function Victus3DViewer({
  isExpanded,
  isVisible,
  powerState,
  activeSection,
  terminalInput,
  terminalStatus,
  pressedKeyCode,
  onActivate,
  onBackdropClick,
  onSelectSection,
  onPowerToggle,
  onKeyPress,
  onTrackpadClick,
  onWebGLUnavailable,
}: Victus3DViewerProps): JSX.Element {
  const mountRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const callbacksRef = useRef({
    onActivate,
    onBackdropClick,
    onSelectSection,
    onPowerToggle,
    onKeyPress,
    onTrackpadClick,
  });
  useEffect(() => {
    callbacksRef.current = {
      onActivate,
      onBackdropClick,
      onSelectSection,
      onPowerToggle,
      onKeyPress,
      onTrackpadClick,
    };
  }, [
    onActivate,
    onBackdropClick,
    onSelectSection,
    onPowerToggle,
    onKeyPress,
    onTrackpadClick,
  ]);

  const stateRef = useRef({
    isExpanded,
    isVisible,
    powerState,
    activeSection,
    terminalInput,
    terminalStatus,
    pressedKeyCode,
    bootStart: 0,
  });

  const savedOrbitRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    active: false,
  });

  // Hover cursor-only response state (mouse only, never triggers on touch!)
  const hoverRef = useRef({
    active: false,
    dragging: false,
    nx: 0,
    ny: 0,
  });

  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const prevExpandedRef = useRef(false);

  // Sync live props into refs without triggering WebGL rebuilds
  useEffect(() => {
    const prevPower = stateRef.current.powerState;
    stateRef.current = {
      isExpanded,
      isVisible,
      powerState,
      activeSection,
      terminalInput,
      terminalStatus,
      pressedKeyCode,
      bootStart:
        powerState === "booting" && prevPower !== "booting"
          ? performance.now()
          : stateRef.current.bootStart,
    };

    if (screenCanvasRef.current && screenTextureRef.current) {
      drawScreenCanvas(screenCanvasRef.current, {
        powerState,
        activeSection,
        terminalInput,
        terminalStatus,
        bootProgress: powerState === "booting" ? 0.12 : 1,
      });
      screenTextureRef.current.needsUpdate = true;
    }

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (camera && controls && prevExpandedRef.current !== isExpanded) {
      if (isExpanded) {
        savedOrbitRef.current = {
          pos: camera.position.clone(),
          target: controls.target.clone(),
        };
        const dir = camera.position.clone().sub(controls.target).normalize();
        const currentDist = camera.position.distanceTo(controls.target);
        const expandedDist = Math.min(currentDist, 4.15);
        cameraGoalRef.current = {
          pos: controls.target.clone().add(dir.multiplyScalar(expandedDist)),
          target: controls.target.clone(),
          active: true,
        };
        controls.enabled = false;
      } else {
        if (savedOrbitRef.current) {
          cameraGoalRef.current = {
            pos: savedOrbitRef.current.pos.clone(),
            target: savedOrbitRef.current.target.clone(),
            active: true,
          };
        }
        controls.enabled = true;
      }
      prevExpandedRef.current = isExpanded;
    }
  }, [
    activeSection,
    isExpanded,
    isVisible,
    powerState,
    pressedKeyCode,
    terminalInput,
    terminalStatus,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const isNarrowMobile = width < 640 || window.innerWidth < 640;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isNarrowMobile,
        alpha: true,
        powerPreference: isNarrowMobile ? "default" : "high-performance",
      });
    } catch {
      onWebGLUnavailable();
      return;
    }

    const gl = renderer.getContext();
    const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    if (typeof maxTexSize === "number" && maxTexSize < 2048) {
      renderer.dispose();
      onWebGLUnavailable();
      return;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isNarrowMobile ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isNarrowMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLUnavailable();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
    camera.position.set(2.55, 1.95, 5.25);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.88, -0.06);
    controls.enableDamping = !shouldReduceMotion;
    controls.dampingFactor = 0.055;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.enablePan = false;
    controls.minDistance = 3.55;
    controls.maxDistance = 8.8;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI - 0.1;
    controls.update();
    controlsRef.current = controls;

    // Restrained neutral studio lighting (zero harsh hotspots)
    scene.add(new THREE.AmbientLight("#E2E8F0", 0.32));

    const keyLight = new THREE.DirectionalLight("#F4F6F9", 1.32);
    keyLight.position.set(4.2, 6.8, 5.0);
    keyLight.castShadow = !isNarrowMobile;
    if (!isNarrowMobile) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.radius = 5;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#D7E2EA", 1.1);
    rimLight.position.set(-4.5, 3.8, -5.4);
    scene.add(rimLight);

    // Subtle moving cursor-driven highlight across lid/bezel (kept soft off palm rest)
    const sheenLight = new THREE.PointLight("#F4F7FA", 0.0, 8.5, 2.0);
    sheenLight.position.set(0, 2.4, 3.4);
    scene.add(sheenLight);

    // Minimal RGB bounce confined directly over the keyboard well (no palm-rest spill)
    const cyanBounce = new THREE.PointLight("#38BDF8", 0.14, 1.9, 2);
    cyanBounce.position.set(-0.95, 0.24, -0.58);
    scene.add(cyanBounce);

    const purpleBounce = new THREE.PointLight("#A855F7", 0.12, 1.9, 2);
    purpleBounce.position.set(0.95, 0.24, -0.58);
    scene.add(purpleBounce);

    // Natural soft contact shadow directly underneath chassis
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 512;
    shadowCanvas.height = 512;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const grad = sctx.createRadialGradient(256, 256, 28, 256, 256, 240);
      grad.addColorStop(0, "rgba(0,0,0,0.68)");
      grad.addColorStop(0.5, "rgba(0,0,0,0.28)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 512, 512);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.1, 4.7),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.105;
    scene.add(contactShadow);

    const laptopGroup = new THREE.Group();
    scene.add(laptopGroup);

    // Procedural PBR textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const metalTex = new THREE.CanvasTexture(
      createBrushedMetalCanvas(512, 512, "#242830")
    );
    metalTex.colorSpace = THREE.SRGBColorSpace;
    const bumpTex = new THREE.CanvasTexture(createBrushedBumpCanvas(512, 512));
    const roughTex = new THREE.CanvasTexture(createRoughnessCanvas(512, 512, 108));
    const backLidTex = new THREE.CanvasTexture(createBackLidCanvas(1024, 640));
    backLidTex.colorSpace = THREE.SRGBColorSpace;
    const bottomTex = new THREE.CanvasTexture(createBottomPanelCanvas(1024, 720));
    bottomTex.colorSpace = THREE.SRGBColorSpace;

    const keySpecs = buildVictusKeySpecs();
    const {
      mapCanvas: deckMapCanvas,
      emissiveCanvas: deckEmissiveCanvas,
      legendsCanvas,
    } = createDeckTextures(keySpecs, 1600, 1120);

    const deckMapTex = new THREE.CanvasTexture(deckMapCanvas);
    deckMapTex.colorSpace = THREE.SRGBColorSpace;
    deckMapTex.anisotropy = maxAniso;
    const deckEmissiveTex = new THREE.CanvasTexture(deckEmissiveCanvas);
    deckEmissiveTex.colorSpace = THREE.SRGBColorSpace;
    deckEmissiveTex.anisotropy = maxAniso;
    const legendsTex = new THREE.CanvasTexture(legendsCanvas);
    legendsTex.colorSpace = THREE.SRGBColorSpace;
    legendsTex.anisotropy = maxAniso;

    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = SCREEN_CANVAS_W;
    screenCanvas.height = SCREEN_CANVAS_H;
    drawScreenCanvas(screenCanvas, {
      powerState: stateRef.current.powerState,
      activeSection: stateRef.current.activeSection,
      terminalInput: stateRef.current.terminalInput,
      terminalStatus: stateRef.current.terminalStatus,
      bootProgress: 1,
    });
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = maxAniso;
    screenCanvasRef.current = screenCanvas;
    screenTextureRef.current = screenTex;

    // Anodized graphite PBR materials — matte palm rest & zero bright streak glare
    const chassisSideMat = new THREE.MeshStandardMaterial({
      color: "#22262E",
      map: metalTex,
      bumpMap: isNarrowMobile ? null : bumpTex,
      bumpScale: 0.0018,
      roughnessMap: roughTex,
      metalness: 0.62,
      roughness: 0.42,
      envMapIntensity: 0.56,
    });
    const deckTopMat = new THREE.MeshStandardMaterial({
      map: deckMapTex,
      bumpMap: isNarrowMobile ? null : bumpTex,
      bumpScale: 0.001,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveMap: deckEmissiveTex,
      emissiveIntensity: 0.42,
      metalness: 0.34,
      roughness: 0.58,
      envMapIntensity: 0.28,
    });
    const bottomMat = new THREE.MeshStandardMaterial({
      map: bottomTex,
      metalness: 0.34,
      roughness: 0.66,
      envMapIntensity: 0.3,
    });
    const backLidMat = new THREE.MeshStandardMaterial({
      map: backLidTex,
      bumpMap: isNarrowMobile ? null : bumpTex,
      bumpScale: 0.0014,
      roughnessMap: roughTex,
      metalness: 0.68,
      roughness: 0.36,
      envMapIntensity: 0.72,
    });
    const bezelMat = new THREE.MeshStandardMaterial({
      color: "#111318",
      metalness: 0.14,
      roughness: 0.54,
      envMapIntensity: 0.26,
    });
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: screenTex,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveMap: screenTex,
      emissiveIntensity: 0.76,
      metalness: 0.04,
      roughness: 0.18,
      clearcoat: isNarrowMobile ? 0.25 : 0.45,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.38,
    });
    const trackpadMat = new THREE.MeshPhysicalMaterial({
      color: "#1C2027",
      metalness: 0.18,
      roughness: 0.44,
      clearcoat: 0.18,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.32,
    });
    const satinChromeMat = new THREE.MeshStandardMaterial({
      color: "#C4CFD8",
      metalness: 0.92,
      roughness: 0.24,
      envMapIntensity: 1.05,
    });

    // === 1. SLIM, DEEPER TAPERED HP VICTUS 16 BASE ===
    const baseW = 3.62;
    const baseH = 0.124;
    const baseD = 2.54;

    const chassisSegs = isNarrowMobile ? 3 : 6;
    const baseMesh = new THREE.Mesh(
      new RoundedBoxGeometry(baseW, baseH, baseD, chassisSegs, 0.032),
      [chassisSideMat, chassisSideMat, deckTopMat, bottomMat, chassisSideMat, chassisSideMat]
    );
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    laptopGroup.add(baseMesh);

    // Subtle front-edge thumb-lift scoop notch
    const scoop = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.022, 0.028, 3, 0.009),
      new THREE.MeshStandardMaterial({
        color: "#14171D",
        metalness: 0.5,
        roughness: 0.45,
      })
    );
    scoop.position.set(0, baseH / 2 - 0.008, baseD / 2 - 0.006);
    laptopGroup.add(scoop);

    // Recessed glass trackpad + hairline chamfer border
    const trackpadMesh = new THREE.Mesh(
      new RoundedBoxGeometry(baseW * 0.356, 0.006, baseD * 0.27, 4, 0.01),
      trackpadMat
    );
    trackpadMesh.position.set(-baseW * 0.042, baseH / 2 + 0.001, baseD * 0.275);
    laptopGroup.add(trackpadMesh);

    // Rubber foot strips underneath chassis
    const footMat = new THREE.MeshStandardMaterial({
      color: "#090B0E",
      roughness: 0.94,
      metalness: 0.02,
    });
    const rearFoot = new THREE.Mesh(
      new RoundedBoxGeometry(baseW * 0.84, 0.024, 0.072, 3, 0.011),
      footMat
    );
    rearFoot.position.set(0, -baseH / 2 - 0.008, -baseD * 0.38);
    laptopGroup.add(rearFoot);
    [-baseW * 0.34, baseW * 0.34].forEach((fx) => {
      const ff = new THREE.Mesh(
        new RoundedBoxGeometry(0.4, 0.022, 0.068, 3, 0.01),
        footMat
      );
      ff.position.set(fx, -baseH / 2 - 0.007, baseD * 0.41);
      laptopGroup.add(ff);
    });

    // Side vents, rear exhaust fins, and recessed metallic ports
    const darkCavityMat = new THREE.MeshStandardMaterial({
      color: "#07080A",
      metalness: 0.35,
      roughness: 0.6,
    });
    const metalRimMat = new THREE.MeshStandardMaterial({
      color: "#6B7482",
      metalness: 0.86,
      roughness: 0.28,
    });
    const usbBlueMat = new THREE.MeshBasicMaterial({ color: "#2563EB" });

    [-1, 1].forEach((s) => {
      for (let i = 0; i < 7; i++) {
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.016, 0.04, 0.03),
          darkCavityMat
        );
        fin.position.set(s * (baseW / 2 + 0.001), -0.004, -0.98 + i * 0.065);
        laptopGroup.add(fin);
      }
    });
    const addPort = (side: -1 | 1, z: number, len: number, h: number, blue = false) => {
      const rim = new THREE.Mesh(
        new RoundedBoxGeometry(0.014, h + 0.008, len + 0.01, 2, 0.003),
        metalRimMat
      );
      rim.position.set(side * (baseW / 2 - 0.002), -0.004, z);
      laptopGroup.add(rim);
      const hole = new THREE.Mesh(new THREE.BoxGeometry(0.016, h, len), darkCavityMat);
      hole.position.set(side * (baseW / 2 + 0.002), -0.004, z);
      laptopGroup.add(hole);
      if (blue) {
        const tab = new THREE.Mesh(
          new THREE.BoxGeometry(0.017, 0.006, len * 0.7),
          usbBlueMat
        );
        tab.position.set(side * (baseW / 2 + 0.003), -0.001, z);
        laptopGroup.add(tab);
      }
    };
    const dc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.016, 16),
      darkCavityMat
    );
    dc.rotation.z = Math.PI / 2;
    dc.position.set(-baseW / 2 + 0.001, -0.004, -0.34);
    laptopGroup.add(dc);
    addPort(-1, -0.14, 0.13, 0.028);
    addPort(-1, 0.08, 0.13, 0.032, true);
    addPort(-1, 0.27, 0.088, 0.02);
    const jack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.016, 14),
      darkCavityMat
    );
    jack.rotation.z = Math.PI / 2;
    jack.position.set(-baseW / 2 + 0.001, -0.004, 0.44);
    laptopGroup.add(jack);
    addPort(1, -0.22, 0.13, 0.032, true);
    addPort(1, 0.02, 0.13, 0.032, true);
    for (let i = 0; i < 24; i++) {
      const rx = -1.32 + i * 0.115;
      if (Math.abs(rx) < 0.12) continue;
      const rearFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.062, 0.044, 0.018),
        darkCavityMat
      );
      rearFin.position.set(rx, -0.004, -baseD / 2 - 0.002);
      laptopGroup.add(rearFin);
    }

    // === 2. LOW-PROFILE MATTE CHICLET KEYS + PRINTED LEGENDS ===
    const keyUnitGeo = new RoundedBoxGeometry(1, 0.01, 1, 2, 0.16);
    const keyCapMat = new THREE.MeshStandardMaterial({
      color: "#15181E",
      metalness: 0.08,
      roughness: 0.58,
      envMapIntensity: 0.25,
    });
    const instancedKeys = new THREE.InstancedMesh(
      keyUnitGeo,
      keyCapMat,
      keySpecs.length
    );
    const keyRestOffsets = new Float32Array(keySpecs.length);
    const keyCurrentOffsets = new Float32Array(keySpecs.length);
    const dummy = new THREE.Object3D();

    keySpecs.forEach((k, i) => {
      const restY = baseH / 2 + 0.0044;
      keyRestOffsets[i] = restY;
      keyCurrentOffsets[i] = restY;
      dummy.position.set(k.x * baseW, restY, k.z * baseD);
      dummy.scale.set(k.w * baseW * 0.94, 1, k.d * baseD * 0.92);
      dummy.updateMatrix();
      instancedKeys.setMatrixAt(i, dummy.matrix);
    });
    instancedKeys.instanceMatrix.needsUpdate = true;
    laptopGroup.add(instancedKeys);

    const legendsPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(baseW, baseD),
      new THREE.MeshBasicMaterial({
        map: legendsTex,
        transparent: true,
        depthWrite: false,
      })
    );
    legendsPlane.rotation.x = -Math.PI / 2;
    legendsPlane.position.y = baseH / 2 + 0.0102;
    laptopGroup.add(legendsPlane);

    const powerKeySpec = keySpecs.find((k) => k.isPower);
    const powerLedMat = new THREE.MeshStandardMaterial({
      color: "#38BDF8",
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 1.6,
      roughness: 0.25,
    });
    const powerLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.0035, 0.011),
      powerLedMat
    );
    if (powerKeySpec) {
      powerLed.position.set(
        powerKeySpec.x * baseW,
        baseH / 2 + 0.0108,
        powerKeySpec.z * baseD - powerKeySpec.d * baseD * 0.28
      );
    }
    laptopGroup.add(powerLed);

    // === 3. REALISTIC DUAL-KNUCKLE HINGE ===
    const hingeMat = new THREE.MeshStandardMaterial({
      color: "#1B1E25",
      metalness: 0.78,
      roughness: 0.28,
      envMapIntensity: 0.85,
    });
    const knuckleGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.32, 24);
    knuckleGeo.rotateZ(Math.PI / 2);
    [-1.18, 1.18].forEach((hx) => {
      const knuckle = new THREE.Mesh(knuckleGeo, hingeMat);
      knuckle.position.set(hx, 0.066, -1.2);
      laptopGroup.add(knuckle);
    });
    const hingeSpine = new THREE.Mesh(
      new RoundedBoxGeometry(2.04, 0.056, 0.078, 3, 0.022),
      hingeMat
    );
    hingeSpine.position.set(0, 0.062, -1.2);
    laptopGroup.add(hingeSpine);

    // === 4. WIDER, THINNER LID + FLUSH 16:9 SCREEN + SATIN 3D BACK V ===
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.07, -1.21);
    lidPivot.rotation.x = -0.24;
    laptopGroup.add(lidPivot);

    const lidW = 3.6;
    const lidH = 2.2;
    const lidT = 0.044;

    const lidShell = new THREE.Mesh(
      new RoundedBoxGeometry(lidW, lidH, lidT, chassisSegs, 0.02),
      [chassisSideMat, chassisSideMat, chassisSideMat, chassisSideMat, bezelMat, backLidMat]
    );
    lidShell.position.set(0, lidH / 2 + 0.02, 0);
    lidShell.castShadow = true;
    lidPivot.add(lidShell);

    const dispW = 3.47;
    const dispH = dispW * (9 / 16);
    const displayMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(dispW, dispH),
      screenMat
    );
    displayMesh.position.set(0, lidH + 0.02 - 0.068 - dispH / 2, lidT / 2 + 0.002);
    lidPivot.add(displayMesh);

    const camLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.004, 16),
      new THREE.MeshStandardMaterial({
        color: "#090B0E",
        metalness: 0.95,
        roughness: 0.08,
      })
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, lidH - 0.014, lidT / 2 + 0.002);
    lidPivot.add(camLens);
    [-0.11, 0.11].forEach((mx) => {
      const mic = new THREE.Mesh(new THREE.CircleGeometry(0.005, 12), darkCavityMat);
      mic.position.set(mx, lidH - 0.014, lidT / 2 + 0.0025);
      lidPivot.add(mic);
    });

    const createVGeometry = (scale: number, depth: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-0.075 * scale, 0.058 * scale);
      shape.lineTo(0, -0.06 * scale);
      shape.lineTo(0.075 * scale, 0.058 * scale);
      shape.lineTo(0.047 * scale, 0.058 * scale);
      shape.lineTo(0, -0.018 * scale);
      shape.lineTo(-0.047 * scale, 0.058 * scale);
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: depth * 0.35,
        bevelSize: depth * 0.25,
        bevelSegments: 2,
      });
    };

    const frontV = new THREE.Mesh(createVGeometry(0.84, 0.0022), satinChromeMat);
    frontV.position.set(0, 0.106, lidT / 2 + 0.001);
    lidPivot.add(frontV);

    const backV = new THREE.Mesh(createVGeometry(3.15, 0.006), satinChromeMat);
    backV.rotation.y = Math.PI;
    backV.position.set(0, lidH / 2 + 0.05, -lidT / 2 - 0.0015);
    lidPivot.add(backV);

    // === 5. DIRECT 3D RAYCASTING ===
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDown: { x: number; y: number; time: number } | null = null;
    const interactiveMeshes: THREE.Object3D[] = [
      displayMesh,
      instancedKeys,
      trackpadMesh,
      baseMesh,
      lidShell,
    ];
    const hoverMeshes: THREE.Object3D[] = [displayMesh, instancedKeys, trackpadMesh];
    const expandedHitMeshes: THREE.Object3D[] = [
      instancedKeys,
      displayMesh,
      trackpadMesh,
      baseMesh,
      lidShell,
    ];

    const getPointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handleScreenHit = (uv: THREE.Vector2) => {
      const s = stateRef.current;
      if (s.powerState === "off") {
        callbacksRef.current.onPowerToggle();
        return;
      }
      if (s.powerState !== "on") return;
      const px = uv.x * SCREEN_CANVAS_W;
      const py = (1 - uv.y) * SCREEN_CANVAS_H;
      const regions = getScreenHitRegions(s.activeSection);
      const hit = regions.find(
        (r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h
      );
      if (!hit) return;

      if (hit.id.startsWith("nav:")) {
        callbacksRef.current.onSelectSection(
          hit.id.slice(4) as ScreenSectionId
        );
      } else if (hit.id === "link:github") {
        window.open(SITE_META.githubUrl, "_blank", "noopener,noreferrer");
      } else if (hit.id === "link:repo") {
        window.open(SITE_META.portfolioRepoUrl, "_blank", "noopener,noreferrer");
      } else if (hit.id === "terminal:focus") {
        callbacksRef.current.onTrackpadClick();
      } else if (hit.id.startsWith("contact:")) {
        const idx = hit.id.slice(8);
        const ch = CONTACT_CHANNELS.find((c) => c.index === idx);
        if (ch) {
          if (ch.isExternal) window.open(ch.href, "_blank", "noopener,noreferrer");
          else window.location.href = ch.href;
        }
      }
    };

    // Pause cursor hover tilt while user is dragging OrbitControls
    const onControlStart = () => {
      hoverRef.current.dragging = true;
    };
    const onControlEnd = () => {
      hoverRef.current.dragging = false;
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("end", onControlEnd);

    const dom = renderer.domElement;
    const finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = { x: e.clientX, y: e.clientY, time: performance.now() };
      if (e.pointerType === "mouse") hoverRef.current.dragging = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.isExpanded) {
        hoverRef.current.active = false;
        getPointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hoverMeshes, false);
        dom.style.cursor = hits.length > 0 ? "pointer" : "default";
        return;
      }

      // Cursor-only response: desktop fine-pointer mouse only, skip touch completely!
      if (e.pointerType !== "mouse" || !finePointerMq.matches || shouldReduceMotion) {
        hoverRef.current.active = false;
        return;
      }
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      hoverRef.current.active = true;
      hoverRef.current.nx = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)
      );
      hoverRef.current.ny = Math.max(
        -1,
        Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1)
      );
    };

    const onPointerLeave = () => {
      hoverRef.current.active = false;
      hoverRef.current.nx = 0;
      hoverRef.current.ny = 0;
      hoverRef.current.dragging = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      hoverRef.current.dragging = false;
      if (!pointerDown) return;
      const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
      const dtMs = performance.now() - pointerDown.time;
      pointerDown = null;
      if (dist >= 6 || dtMs > 450) return;

      getPointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      if (!stateRef.current.isExpanded) {
        if (raycaster.intersectObjects(interactiveMeshes, false).length > 0) {
          hoverRef.current.active = false;
          hoverRef.current.nx = 0;
          hoverRef.current.ny = 0;
          callbacksRef.current.onActivate();
        }
        return;
      }

      const hits = raycaster.intersectObjects(expandedHitMeshes, false);
      if (hits.length === 0) {
        callbacksRef.current.onBackdropClick();
        return;
      }

      const first = hits[0];
      if (first.object === instancedKeys && typeof first.instanceId === "number") {
        const spec = keySpecs[first.instanceId];
        if (spec?.isPower) {
          callbacksRef.current.onPowerToggle();
        } else if (spec?.code) {
          callbacksRef.current.onKeyPress(spec.code);
        }
      } else if (first.object === displayMesh && first.uv) {
        handleScreenHit(first.uv);
      } else if (first.object === trackpadMesh) {
        callbacksRef.current.onTrackpadClick();
      }
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerleave", onPointerLeave);
    dom.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const nw = Math.max(1, container.clientWidth);
      const nh = Math.max(1, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    // Pre-allocated animation & spring state (zero per-frame GC churn)
    const ledBootColor = new THREE.Color("#A855F7");
    const ledOnColor = new THREE.Color("#38BDF8");
    const ledOffColor = new THREE.Color("#22262E");
    const springPos = { rx: 0, ry: 0, px: 0, py: 0 };
    const springVel = { rx: 0, ry: 0, px: 0, py: 0 };
    const updateSpring = (
      axis: "rx" | "ry" | "px" | "py",
      target: number,
      stiffness: number,
      damping: number,
      dt: number
    ) => {
      const accel = (target - springPos[axis]) * stiffness - springVel[axis] * damping;
      springVel[axis] += accel * dt;
      springPos[axis] += springVel[axis] * dt;
    };

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastBootDraw = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;
      // Pause expensive GPU work when compact Hero canvas has scrolled offscreen
      if (!s.isVisible && !s.isExpanded) return;
      const h = hoverRef.current;

      // Subtle cursor-following tilt & parallax (desktop mouse hover only, idle in compact view)
      const hoverEnabled =
        !shouldReduceMotion && !s.isExpanded && !h.dragging && h.active;
      const targetRy = hoverEnabled ? h.nx * 0.14 : 0;
      const targetRx = hoverEnabled ? h.ny * 0.075 : 0;
      const targetPx = hoverEnabled ? h.nx * 0.095 : 0;
      const targetPy = hoverEnabled ? -h.ny * 0.045 : 0;

      if (shouldReduceMotion) {
        springPos.rx = 0;
        springPos.ry = 0;
        springPos.px = 0;
        springPos.py = 0;
      } else {
        updateSpring("rx", targetRx, 95, 14, dt);
        updateSpring("ry", targetRy, 95, 14, dt);
        updateSpring("px", targetPx, 95, 14, dt);
        updateSpring("py", targetPy, 95, 14, dt);
      }

      const idleFloatY =
        !shouldReduceMotion && s.powerState !== "off" && !s.isExpanded
          ? Math.sin(elapsed * 1.05) * 0.03
          : 0;

      laptopGroup.rotation.x = springPos.rx;
      laptopGroup.rotation.y = springPos.ry;
      laptopGroup.position.x = springPos.px;
      laptopGroup.position.y = damp(laptopGroup.position.y, idleFloatY + springPos.py, 10, dt);

      // Subtle moving reflection light across upper lid/edges (kept off palm rest)
      const sheenTargetX = hoverEnabled ? h.nx * 2.4 : 0.4;
      const sheenTargetY = hoverEnabled ? 2.2 - h.ny * 1.1 : 2.5;
      const sheenTargetInt = hoverEnabled ? 0.5 : 0.0;
      sheenLight.position.x = damp(sheenLight.position.x, sheenTargetX, 7.5, dt);
      sheenLight.position.y = damp(sheenLight.position.y, sheenTargetY, 7.5, dt);
      sheenLight.intensity = damp(sheenLight.intensity, sheenTargetInt, 6.5, dt);

      // Frame-rate-independent physical keycap depression
      let keysDirty = false;
      for (let i = 0; i < keySpecs.length; i++) {
        const spec = keySpecs[i];
        const isDown =
          s.pressedKeyCode !== null &&
          spec.code !== undefined &&
          spec.code.toLowerCase() === s.pressedKeyCode.toLowerCase();
        const goalY = isDown ? keyRestOffsets[i] - 0.0068 : keyRestOffsets[i];
        const nextY = damp(keyCurrentOffsets[i], goalY, 26, dt);
        if (Math.abs(nextY - keyCurrentOffsets[i]) > 0.00018) {
          keyCurrentOffsets[i] = nextY;
          dummy.position.set(spec.x * baseW, nextY, spec.z * baseD);
          dummy.scale.set(spec.w * baseW * 0.94, 1, spec.d * baseD * 0.92);
          dummy.updateMatrix();
          instancedKeys.setMatrixAt(i, dummy.matrix);
          keysDirty = true;
        }
      }
      if (keysDirty) instancedKeys.instanceMatrix.needsUpdate = true;

      // Smooth emissive & restrained keyboard RGB transitions
      const isLit = s.powerState === "on" || s.powerState === "booting";
      deckTopMat.emissiveIntensity = damp(
        deckTopMat.emissiveIntensity,
        s.powerState === "on" ? 0.42 : s.powerState === "booting" ? 0.28 : 0.0,
        7.5,
        dt
      );
      screenMat.emissiveIntensity = damp(
        screenMat.emissiveIntensity,
        isLit ? 0.76 : 0.05,
        8,
        dt
      );
      cyanBounce.intensity = damp(cyanBounce.intensity, isLit ? 0.14 : 0.02, 7, dt);
      purpleBounce.intensity = damp(purpleBounce.intensity, isLit ? 0.12 : 0.02, 7, dt);

      if (s.powerState === "booting") {
        powerLedMat.emissive.copy(ledBootColor);
        powerLedMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 8) * 0.7;
        // Throttle canvas upload to ~30fps during boot for silky frame times
        if (now - lastBootDraw > 32) {
          lastBootDraw = now;
          const progress = Math.min(1, (now - s.bootStart) / 1100);
          drawScreenCanvas(screenCanvas, {
            powerState: s.powerState,
            activeSection: s.activeSection,
            terminalInput: s.terminalInput,
            terminalStatus: s.terminalStatus,
            bootProgress: progress,
          });
          screenTex.needsUpdate = true;
        }
      } else if (s.powerState === "on") {
        powerLedMat.emissive.copy(ledOnColor);
        powerLedMat.emissiveIntensity = 1.6;
      } else {
        powerLedMat.emissive.copy(ledOffColor);
        powerLedMat.emissiveIntensity = 0.0;
      }

      // Frame-rate-independent camera glide preserving exact angle
      if (cameraGoalRef.current.active) {
        if (shouldReduceMotion) {
          camera.position.copy(cameraGoalRef.current.pos);
          controls.target.copy(cameraGoalRef.current.target);
          cameraGoalRef.current.active = false;
        } else {
          const alpha = 1 - Math.exp(-5.6 * dt);
          camera.position.lerp(cameraGoalRef.current.pos, alpha);
          controls.target.lerp(cameraGoalRef.current.target, alpha);
          if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.008) {
            camera.position.copy(cameraGoalRef.current.pos);
            controls.target.copy(cameraGoalRef.current.target);
            cameraGoalRef.current.active = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("end", onControlEnd);
      dom.removeEventListener("webglcontextlost", onContextLost);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerleave", onPointerLeave);
      dom.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      envTex.dispose();
      metalTex.dispose();
      bumpTex.dispose();
      roughTex.dispose();
      backLidTex.dispose();
      bottomTex.dispose();
      deckMapTex.dispose();
      deckEmissiveTex.dispose();
      legendsTex.dispose();
      screenTex.dispose();
      shadowTex.dispose();
      if (dom.parentElement === container) {
        container.removeChild(dom);
      }
      screenCanvasRef.current = null;
      screenTextureRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [onWebGLUnavailable, shouldReduceMotion]);

  return (
    <div
      ref={mountRef}
      role="button"
      tabIndex={isExpanded ? -1 : 0}
      aria-label="Interactive 3D HP Victus laptop — drag to rotate 360 degrees, click to interact"
      onKeyDown={(event) => {
        if (!isExpanded && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          callbacksRef.current.onActivate();
        }
      }}
      className={`h-full w-full touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
        isExpanded ? "cursor-default" : "cursor-grab active:cursor-grabbing"
      }`}
    />
  );
}
