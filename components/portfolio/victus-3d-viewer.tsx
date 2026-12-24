"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type JSX } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import type {
  PowerState,
  ScreenSectionId,
} from "@/components/portfolio/laptop-screen";
import { CONTACT_CHANNELS, SITE_META } from "@/lib/portfolio-data";
import { createExpandedDeskScene, DESK_SURFACE_Y } from "@/lib/victus-desk";
import {
  buildVictusKeySpecs,
  drawScreenCanvas,
  getScreenHitRegions,
  SCREEN_CANVAS_H,
  SCREEN_CANVAS_W,
} from "@/lib/victus-textures";

export type InteractionPhase =
  | "idle"
  | "aligning"
  | "expanding"
  | "interactive"
  | "closing";

interface Victus3DViewerProps {
  readonly phase: InteractionPhase;
  readonly isVisible: boolean;
  readonly allowInteraction: boolean;
  readonly powerState: PowerState;
  readonly activeSection: ScreenSectionId;
  readonly terminalInput: string;
  readonly terminalStatus: string;
  readonly pressedKeyCode: string | null;
  readonly onActivate: () => void;
  readonly onFrontAligned: () => void;
  readonly onBackdropClick: () => void;
  readonly onSelectSection: (section: ScreenSectionId) => void;
  readonly onPowerToggle: () => void;
  readonly onKeyPress: (code: string) => void;
  readonly onTrackpadClick: () => void;
  readonly onWebGLUnavailable: () => void;
}

const FBX_MODEL_URL = "/models/hp-victus/Laptops.fbx";
const FBX_TEX_BASE = "/models/hp-victus/textures";

/**
 * Measured from Laptops.fbx raw mesh coordinates (centimeters, Y-up, +Z front).
 * Base bounds: x=[-14.5789, 20.4854], y=[0, 2.192], z=[-11.489, 11.771]
 * Full bounds: width=35.0643, height=24.5, depth=29.0001
 */
const TARGET_WIDTH = 3.62;
const RAW_WIDTH = 35.0643;
const FBX_SCALE = TARGET_WIDTH / RAW_WIDTH;
const RAW_BASE_CENTER_X = 2.9532;
const RAW_BASE_CENTER_Z = 0.141;

/** Fallback raw screen quad vertices extracted from Laptops.fbx screen triangles. */
const FALLBACK_SCREEN_QUAD = {
  bl: new THREE.Vector3(-13.498, 6.4239, -12.0922),
  br: new THREE.Vector3(19.0259, 6.4239, -12.0922),
  tr: new THREE.Vector3(19.217, 23.488, -16.7157),
  tl: new THREE.Vector3(-13.689, 23.488, -16.7157),
  normal: new THREE.Vector3(0, 0.26152, 0.9652).normalize(),
};

/** Measured raw keywell, Power key, and trackpad footprints on Laptops.fbx deck. */
const RAW_KEYWELL = {
  minX: -13.938,
  maxX: 19.81,
  minZ: -7.022,
  maxZ: 3.101,
  y: 2.15,
};
const RAW_POWER_KEY = {
  minX: 9.299,
  maxX: 10.656,
  minZ: -7.051,
  maxZ: -5.915,
  y: 2.165,
};
const RAW_TRACKPAD = {
  minX: -6.2,
  maxX: 6.2,
  minZ: 3.45,
  maxZ: 10.25,
  y: 1.94,
};

/** Shortest signed angle difference from a to b in [-PI, PI]. */
function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/** Camera presets framed for the scaled FBX HP Victus 16 (y in [-0.082, 2.447]). */
const COMPACT_CAMERA_POS = new THREE.Vector3(2.65, 2.25, 5.55);
const COMPACT_CAMERA_TARGET = new THREE.Vector3(0, 1.12, -0.12);
const FRONT_ALIGN_POS = new THREE.Vector3(0, 1.65, 5.55);
const FRONT_ALIGN_TARGET = new THREE.Vector3(0, 1.12, -0.1);
const FRONT_INTERACTIVE_POS = new THREE.Vector3(0, 1.68, 6.2);
const FRONT_INTERACTIVE_TARGET = new THREE.Vector3(0, 1.06, -0.15);

/** Frame-rate-independent exponential smoothing helper. */
function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Extracts the exact screen quad corners directly from the loaded FBX mesh's
 * two large forward-facing screen triangles, falling back to measured constants
 * if the expected triangle layout isn't matched.
 */
function createScreenQuadGeometry(fbxMesh: THREE.Mesh): THREE.BufferGeometry {
  let bl = FALLBACK_SCREEN_QUAD.bl.clone();
  let br = FALLBACK_SCREEN_QUAD.br.clone();
  let tr = FALLBACK_SCREEN_QUAD.tr.clone();
  let tl = FALLBACK_SCREEN_QUAD.tl.clone();
  const normal = FALLBACK_SCREEN_QUAD.normal.clone();

  const pos = fbxMesh.geometry.attributes.position;
  if (pos) {
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const triN = new THREE.Vector3();
    const candidates: THREE.Vector3[] = [];
    const normals: THREE.Vector3[] = [];

    for (let i = 0; i < pos.count; i += 3) {
      vA.fromBufferAttribute(pos, i);
      vB.fromBufferAttribute(pos, i + 1);
      vC.fromBufferAttribute(pos, i + 2);
      e1.subVectors(vB, vA);
      e2.subVectors(vC, vA);
      triN.crossVectors(e1, e2);
      const area = triN.length() * 0.5;
      if (area < 200) continue;
      triN.normalize();
      if (triN.z > 0.9) {
        candidates.push(vA.clone(), vB.clone(), vC.clone());
        normals.push(triN.clone());
      }
    }

    if (candidates.length >= 6 && normals.length >= 2) {
      // Deduplicate the 4 corners and sort into bottom/top + left/right
      const unique: THREE.Vector3[] = [];
      for (const p of candidates) {
        if (!unique.some((q) => q.distanceToSquared(p) < 0.05)) {
          unique.push(p);
        }
      }
      if (unique.length === 4) {
        unique.sort((a, b) => a.y - b.y);
        const bottom = unique.slice(0, 2).sort((a, b) => a.x - b.x);
        const top = unique.slice(2, 4).sort((a, b) => a.x - b.x);
        bl = bottom[0];
        br = bottom[1];
        tl = top[0];
        tr = top[1];
        normal.copy(normals[0]).add(normals[1]).normalize();
      }
    }
  }

  // Offset slightly along the screen normal to avoid z-fighting with the FBX face
  const offset = normal.multiplyScalar(0.045);
  bl.add(offset);
  br.add(offset);
  tr.add(offset);
  tl.add(offset);

  const positions = new Float32Array([
    bl.x, bl.y, bl.z,
    br.x, br.y, br.z,
    tr.x, tr.y, tr.z,
    tl.x, tl.y, tl.z,
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);
  const indices = [0, 1, 2, 0, 2, 3];

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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

  addPanel("#F4F6F9", 1.35, [0, 7.2, 2.2], [Math.PI / 2, 0, 0], [14, 7]);
  addPanel("#DDE5EC", 1.0, [-5.5, 4.0, -7], [0, 0.45, 0], [12, 3.8]);
  addPanel("#CBD5E1", 0.65, [5.5, 2.8, 3], [0, -Math.PI / 2.2, 0], [9, 3.5]);
  addPanel("#94A3B8", 0.45, [0, 1.4, 7], [0, 0, 0], [11, 3.5]);
  addPanel("#1E293B", 0.35, [0, -4, 0], [-Math.PI / 2, 0, 0], [14, 14]);

  const rt = pmrem.fromScene(envScene, 0.06);
  panelGeo.dispose();
  materials.forEach((m) => m.dispose());
  pmrem.dispose();
  return rt.texture;
}

/**
 * Loads the supplied local HP Victus FBX model and its 5 PBR textures with
 * proper color spaces, AO channel binding, and live portfolio screen overlay.
 */
export function Victus3DViewer({
  phase,
  isVisible,
  allowInteraction,
  powerState,
  activeSection,
  terminalInput,
  terminalStatus,
  pressedKeyCode,
  onActivate,
  onFrontAligned,
  onBackdropClick,
  onSelectSection,
  onPowerToggle,
  onKeyPress,
  onTrackpadClick,
  onWebGLUnavailable,
}: Victus3DViewerProps): JSX.Element {
  const isExpanded = phase !== "idle";
  const isInteractive = phase === "interactive";
  const mountRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [modelReady, setModelReady] = useState(false);

  const callbacksRef = useRef({
    onActivate,
    onFrontAligned,
    onBackdropClick,
    onSelectSection,
    onPowerToggle,
    onKeyPress,
    onTrackpadClick,
    onWebGLUnavailable,
  });
  useEffect(() => {
    callbacksRef.current = {
      onActivate,
      onFrontAligned,
      onBackdropClick,
      onSelectSection,
      onPowerToggle,
      onKeyPress,
      onTrackpadClick,
      onWebGLUnavailable,
    };
  }, [
    onActivate,
    onFrontAligned,
    onBackdropClick,
    onSelectSection,
    onPowerToggle,
    onKeyPress,
    onTrackpadClick,
    onWebGLUnavailable,
  ]);

  const stateRef = useRef({
    phase,
    isExpanded,
    isInteractive,
    isVisible,
    allowInteraction,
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
  const cameraTweenRef = useRef<{
    fromSph: THREE.Spherical;
    toSph: THREE.Spherical;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    deltaTheta: number;
    startMs: number;
    durationMs: number;
    active: boolean;
    notifyAligned: boolean;
  }>({
    fromSph: new THREE.Spherical(),
    toSph: new THREE.Spherical(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    deltaTheta: 0,
    startMs: 0,
    durationMs: 480,
    active: false,
    notifyAligned: false,
  });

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
  const prevPhaseRef = useRef<InteractionPhase>("idle");

  // Sync live props into refs without rebuilding WebGL context or reloading FBX
  useEffect(() => {
    const prevPower = stateRef.current.powerState;
    stateRef.current = {
      phase,
      isExpanded,
      isInteractive,
      isVisible,
      allowInteraction,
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
    const prevPhase = prevPhaseRef.current;
    if (camera && controls && prevPhase !== phase) {
      const startSphericalTween = (
        toPos: THREE.Vector3,
        toTarget: THREE.Vector3,
        baseDurationMs: number,
        notifyAligned: boolean
      ) => {
        const fromOffset = camera.position.clone().sub(controls.target);
        const toOffset = toPos.clone().sub(toTarget);
        const fromSph = new THREE.Spherical().setFromVector3(fromOffset);
        const toSph = new THREE.Spherical().setFromVector3(toOffset);
        const deltaTheta = shortestAngleDelta(fromSph.theta, toSph.theta);
        cameraTweenRef.current = {
          fromSph,
          toSph,
          fromTarget: controls.target.clone(),
          toTarget: toTarget.clone(),
          deltaTheta,
          startMs: performance.now(),
          durationMs: shouldReduceMotion ? 1 : baseDurationMs,
          active: true,
          notifyAligned,
        };
      };

      if (phase === "aligning") {
        if (prevPhase === "idle") {
          savedOrbitRef.current = {
            pos: camera.position.clone(),
            target: controls.target.clone(),
          };
        }
        const fromOff = camera.position.clone().sub(controls.target);
        const toOff = FRONT_ALIGN_POS.clone().sub(FRONT_ALIGN_TARGET);
        const fromSph = new THREE.Spherical().setFromVector3(fromOff);
        const toSph = new THREE.Spherical().setFromVector3(toOff);
        const angDist = Math.abs(shortestAngleDelta(fromSph.theta, toSph.theta));
        const duration = Math.round(180 + (angDist / Math.PI) * 340);
        controls.enabled = false;
        hoverRef.current.active = false;
        hoverRef.current.nx = 0;
        hoverRef.current.ny = 0;
        startSphericalTween(FRONT_ALIGN_POS, FRONT_ALIGN_TARGET, duration, true);
      } else if (phase === "expanding") {
        controls.enabled = false;
        hoverRef.current.active = false;
        startSphericalTween(
          FRONT_INTERACTIVE_POS,
          FRONT_INTERACTIVE_TARGET,
          520,
          false
        );
      } else if (phase === "closing") {
        controls.enabled = false;
        const backPos = savedOrbitRef.current?.pos ?? FRONT_ALIGN_POS;
        const backTarget = savedOrbitRef.current?.target ?? FRONT_ALIGN_TARGET;
        startSphericalTween(backPos, backTarget, 500, false);
      } else if (phase === "idle") {
        controls.enabled = true;
      }

      prevPhaseRef.current = phase;
    }
  }, [
    activeSection,
    allowInteraction,
    isExpanded,
    isInteractive,
    isVisible,
    phase,
    powerState,
    pressedKeyCode,
    shouldReduceMotion,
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
      callbacksRef.current.onWebGLUnavailable();
      return;
    }

    const gl = renderer.getContext();
    const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    if (typeof maxTexSize === "number" && maxTexSize < 2048) {
      renderer.dispose();
      callbacksRef.current.onWebGLUnavailable();
      return;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isNarrowMobile ? 1.25 : 1.5)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isNarrowMobile;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.outline = "none";
    renderer.domElement.style.border = "0";
    container.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      callbacksRef.current.onWebGLUnavailable();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    let disposed = false;
    let envTex: THREE.Texture | null = null;
    let envIdleHandle: number | null = null;
    let envTimer: number | null = null;
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    const createEnvironmentWhenIdle = () => {
      if (disposed || envTex) return;
      envTex = createStudioEnvironment(renderer);
      scene.environment = envTex;
    };

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
    camera.position.copy(COMPACT_CAMERA_POS);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(COMPACT_CAMERA_TARGET);
    controls.enableDamping = !shouldReduceMotion;
    controls.dampingFactor = 0.055;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.enablePan = false;
    controls.minDistance = 3.85;
    controls.maxDistance = 9.4;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI - 0.1;
    controls.update();
    controlsRef.current = controls;

    // Neutral studio lighting matched to dark anodized graphite PBR maps
    scene.add(new THREE.AmbientLight("#E2E8F0", 0.36));

    const keyLight = new THREE.DirectionalLight("#F4F6F9", 1.2);
    keyLight.position.set(4.2, 6.8, 5.0);
    keyLight.castShadow = !isNarrowMobile;
    if (!isNarrowMobile) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.radius = 5;
      keyLight.shadow.camera.left = -4.2;
      keyLight.shadow.camera.right = 4.2;
      keyLight.shadow.camera.top = 3.6;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#D7E2EA", 0.82);
    rimLight.position.set(-4.5, 3.8, -5.4);
    scene.add(rimLight);

    // Subtle moving cursor-driven highlight across lid/edges
    const sheenLight = new THREE.PointLight("#F4F7FA", 0.0, 8.5, 2.0);
    sheenLight.position.set(0, 2.6, 3.5);
    scene.add(sheenLight);

    // Restrained RGB bounce over the keyboard well only (no palm-rest wash)
    const cyanBounce = new THREE.PointLight("#38BDF8", 0.12, 1.85, 2);
    cyanBounce.position.set(-0.92, 0.34, -0.35);
    scene.add(cyanBounce);

    const purpleBounce = new THREE.PointLight("#A855F7", 0.1, 1.85, 2);
    purpleBounce.position.set(0.92, 0.34, -0.35);
    scene.add(purpleBounce);

    // Compact hero floating contact shadow (cross-fades out when desk appears)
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
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.1, 4.7),
      contactShadowMat
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = DESK_SURFACE_Y - 0.02;
    scene.add(contactShadow);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Expanded-view desk surface, small plant (left), and pen holder (right)
    const deskScene = createExpandedDeskScene(maxAniso, !isNarrowMobile);
    scene.add(deskScene.group);
    let deskOpacity = 0;

    // Animated root group for gentle idle float & restrained cursor-follow tilt
    const laptopGroup = new THREE.Group();
    scene.add(laptopGroup);

    // Scaled & centered container holding the FBX mesh + live screen + hit regions
    const modelPivot = new THREE.Group();
    modelPivot.position.set(0, DESK_SURFACE_Y, 0);
    modelPivot.scale.setScalar(FBX_SCALE);
    laptopGroup.add(modelPivot);

    // Live 16:9 portfolio canvas texture drawn onto the FBX's exact screen quad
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

    const screenMat = new THREE.MeshPhysicalMaterial({
      map: screenTex,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveMap: screenTex,
      emissiveIntensity: 0.78,
      metalness: 0.04,
      roughness: 0.18,
      clearcoat: isNarrowMobile ? 0.2 : 0.42,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.36,
    });

    // Subtle tiny power status LED placed directly on the FBX's physical Power key
    const powerLedMat = new THREE.MeshStandardMaterial({
      color: "#38BDF8",
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 1.6,
      roughness: 0.25,
    });

    // Track loaded FBX resources cleanly for disposal (including late-resolving loads)
    let isModelReady = false;
    let fbxRoot: THREE.Group | null = null;
    let loadedTextures: THREE.Texture[] = [];
    let displayMesh: THREE.Mesh | null = null;
    let powerHitMesh: THREE.Mesh | null = null;
    let keyboardHitMesh: THREE.Mesh | null = null;
    let trackpadHitMesh: THREE.Mesh | null = null;
    let interactiveHitMeshes: THREE.Object3D[] = [];
    let hoverMeshes: THREE.Object3D[] = [];
    const keySpecs = buildVictusKeySpecs();

    const disposeObjectResources = (root: THREE.Object3D) => {
      const geoSet = new Set<THREE.BufferGeometry>();
      const matSet = new Set<THREE.Material>();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (!geoSet.has(obj.geometry)) {
            geoSet.add(obj.geometry);
            obj.geometry.dispose();
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!matSet.has(m)) {
              matSet.add(m);
              m.dispose();
            }
          });
        }
      });
    };

    const texLoader = new THREE.TextureLoader();
    const fbxLoader = new FBXLoader();
    // Prevent FBXLoader from attempting relative fetches for embedded Maya|baseColor refs
    fbxLoader.setResourcePath(`${FBX_TEX_BASE}/`);

    const loadTexture = (url: string) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        texLoader.load(url, resolve, undefined, reject);
      });

    const loadFbx = (url: string) =>
      new Promise<THREE.Group>((resolve, reject) => {
        fbxLoader.load(url, resolve, undefined, reject);
      });

    loadFbx(FBX_MODEL_URL)
      .then((loadedGroup) => {
        if (disposed) {
          disposeObjectResources(loadedGroup);
          return;
        }

        // Show the actual model as soon as the compact FBX is parsed. The larger
        // PBR maps decode in afterward so a slow texture request cannot hold up
        // the whole laptop or leave the hero stuck on its loading indicator.
        const chassisMaterial = new THREE.MeshPhysicalMaterial({
          color: "#555a63",
          metalness: 0.48,
          roughness: 0.62,
          clearcoat: 0.08,
          clearcoatRoughness: 0.58,
          envMapIntensity: 0.72,
          vertexColors: false,
        });

        // Shift raw FBX so its base sits centered on (0, 0, 0) with feet at y=0
        loadedGroup.position.set(-RAW_BASE_CENTER_X, 0, -RAW_BASE_CENTER_Z);

        let primaryMesh: THREE.Mesh | null = null;
        loadedGroup.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          // Laptops.fbx stores all-black vertex colors; remove so PBR lighting works
          if (child.geometry.attributes.color) {
            child.geometry.deleteAttribute("color");
          }
          // Replace Maya aiStandardSurface fallback material with our PBR maps
          const oldMats = Array.isArray(child.material)
            ? child.material
            : [child.material];
          oldMats.forEach((m) => m.dispose());

          child.material = chassisMaterial;
          child.castShadow = !isNarrowMobile;
          child.receiveShadow = !isNarrowMobile;
          if (!primaryMesh) primaryMesh = child;
        });

        fbxRoot = loadedGroup;
        modelPivot.add(loadedGroup);

        // Build exact live portfolio screen quad over the FBX's screen opening
        if (primaryMesh) {
          const screenGeo = createScreenQuadGeometry(primaryMesh);
          const screenMesh = new THREE.Mesh(screenGeo, screenMat);
          screenMesh.position.set(-RAW_BASE_CENTER_X, 0, -RAW_BASE_CENTER_Z);
          displayMesh = screenMesh;
          modelPivot.add(screenMesh);
        }

        // Invisible raycast-only hit regions aligned to the FBX's real deck features
        const invisibleMat = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });

        const addDeckPlane = (
          bounds: { minX: number; maxX: number; minZ: number; maxZ: number; y: number }
        ) => {
          const w = bounds.maxX - bounds.minX;
          const d = bounds.maxZ - bounds.minZ;
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), invisibleMat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.set(
            (bounds.minX + bounds.maxX) * 0.5 - RAW_BASE_CENTER_X,
            bounds.y,
            (bounds.minZ + bounds.maxZ) * 0.5 - RAW_BASE_CENTER_Z
          );
          modelPivot.add(mesh);
          return mesh;
        };

        powerHitMesh = addDeckPlane(RAW_POWER_KEY);
        keyboardHitMesh = addDeckPlane(RAW_KEYWELL);
        trackpadHitMesh = addDeckPlane(RAW_TRACKPAD);

        // Tiny glowing power indicator strip right above the physical Power key
        const powerLed = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.04, 0.14),
          powerLedMat
        );
        powerLed.position.set(
          (RAW_POWER_KEY.minX + RAW_POWER_KEY.maxX) * 0.5 - RAW_BASE_CENTER_X,
          RAW_POWER_KEY.y + 0.04,
          RAW_POWER_KEY.minZ + 0.24 - RAW_BASE_CENTER_Z
        );
        modelPivot.add(powerLed);

        hoverMeshes = [displayMesh, powerHitMesh, keyboardHitMesh, trackpadHitMesh].filter(
          (m): m is THREE.Mesh => m !== null
        );
        interactiveHitMeshes = [
          ...hoverMeshes,
          loadedGroup,
        ];

        isModelReady = true;
        setModelReady(true);

        // Reflection-map setup is heavier than parsing this small FBX. Defer it
        // until the actual laptop is already visible so startup feels faster.
        if (idleWindow.requestIdleCallback) {
          envIdleHandle = idleWindow.requestIdleCallback(
            createEnvironmentWhenIdle,
            { timeout: 1200 }
          );
        } else {
          envTimer = window.setTimeout(createEnvironmentWhenIdle, 180);
        }

        const textureTier = isNarrowMobile ? "mobile-1k" : "desktop-2k";
        const textureBase = `${FBX_TEX_BASE}/${textureTier}`;
        void Promise.allSettled([
          loadTexture(`${textureBase}/texture_diff.png`),
          loadTexture(`${textureBase}/texture_metal.png`),
          loadTexture(`${textureBase}/texture_normal.png`),
          loadTexture(`${textureBase}/texture_occlusion.png`),
          loadTexture(`${textureBase}/texture_rough.png`),
        ]).then((results) => {
          const textures = results.flatMap((result) =>
            result.status === "fulfilled" ? [result.value] : []
          );
          if (disposed) {
            textures.forEach((texture) => texture.dispose());
            return;
          }
          if (textures.length !== results.length) {
            textures.forEach((texture) => texture.dispose());
            return;
          }

          const [diffTex, metalTex, normalTex, aoTex, roughTex] = textures;
          if (!diffTex || !metalTex || !normalTex || !aoTex || !roughTex) return;

          // Configure exact color spaces & UV channel (uv1 in this FBX is empty zeros!)
          diffTex.colorSpace = THREE.SRGBColorSpace;
          normalTex.colorSpace = THREE.NoColorSpace;
          metalTex.colorSpace = THREE.NoColorSpace;
          roughTex.colorSpace = THREE.NoColorSpace;
          aoTex.colorSpace = THREE.NoColorSpace;
          aoTex.channel = 0;
          textures.forEach((texture) => {
            texture.anisotropy = Math.min(maxAniso, isNarrowMobile ? 4 : 8);
            texture.needsUpdate = true;
          });

          // A restrained graphite tint keeps the supplied albedo from reading
          // silver-white under the studio softboxes; subtle clearcoat preserves
          // the real anodized finish without a plastic-looking hotspot.
          chassisMaterial.color.set("#bcc1c9");
          chassisMaterial.map = diffTex;
          chassisMaterial.normalMap = isNarrowMobile ? null : normalTex;
          chassisMaterial.normalScale.set(0.92, 0.92);
          chassisMaterial.metalnessMap = metalTex;
          chassisMaterial.metalness = 0.62;
          chassisMaterial.roughnessMap = roughTex;
          chassisMaterial.roughness = 0.92;
          chassisMaterial.aoMap = aoTex;
          chassisMaterial.aoMapIntensity = 0.86;
          chassisMaterial.envMapIntensity = 0.62;
          chassisMaterial.needsUpdate = true;
          loadedTextures = textures;
        });
      })
      .catch(() => {
        if (!disposed) {
          callbacksRef.current.onWebGLUnavailable();
        }
      });

    // === DIRECT 3D RAYCASTING ===
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let activeTap: {
      pointerId: number;
      startX: number;
      startY: number;
      maxDist: number;
    } | null = null;
    let lastTriggerMs = 0;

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

    const handleKeyboardUvHit = (uv: THREE.Vector2) => {
      // Map clicked UV on the FBX keywell directly to the closest Victus key spec
      const nx = -0.442 + uv.x * (0.442 - -0.442);
      const nz = -0.352 + (1 - uv.y) * (0.056 - -0.352);
      let best: (typeof keySpecs)[number] | null = null;
      let bestDist = Infinity;
      for (const spec of keySpecs) {
        const dx = nx - spec.x;
        const dz = nz - spec.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDist) {
          bestDist = d2;
          best = spec;
        }
      }
      if (!best) return;
      if (best.isPower) {
        callbacksRef.current.onPowerToggle();
      } else if (best.code) {
        callbacksRef.current.onKeyPress(best.code);
      }
    };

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
      if (!e.isPrimary) {
        activeTap = null;
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      activeTap = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        maxDist: 0,
      };
      if (e.pointerType === "mouse") hoverRef.current.dragging = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeTap && e.pointerId === activeTap.pointerId) {
        const d = Math.hypot(
          e.clientX - activeTap.startX,
          e.clientY - activeTap.startY
        );
        if (d > activeTap.maxDist) activeTap.maxDist = d;
      }

      if (!isModelReady) return;

      if (stateRef.current.isExpanded) {
        hoverRef.current.active = false;
        if (!stateRef.current.isInteractive) {
          dom.style.cursor = "default";
          return;
        }
        getPointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        laptopGroup.updateMatrixWorld(true);
        const hits = raycaster.intersectObjects(hoverMeshes, false);
        dom.style.cursor = hits.length > 0 ? "pointer" : "default";
        return;
      }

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

    const onPointerCancel = (e: PointerEvent) => {
      if (activeTap && e.pointerId === activeTap.pointerId) {
        activeTap = null;
      }
      hoverRef.current.dragging = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      hoverRef.current.dragging = false;
      if (!activeTap || e.pointerId !== activeTap.pointerId) return;
      const moveDist = Math.max(
        activeTap.maxDist,
        Math.hypot(e.clientX - activeTap.startX, e.clientY - activeTap.startY)
      );
      activeTap = null;
      if (moveDist >= 8 || !isModelReady) return;

      const now = performance.now();
      if (now - lastTriggerMs < 140) return;
      if (e.target !== dom) return;

      getPointerNdc(e.clientX, e.clientY);
      camera.updateMatrixWorld(true);
      laptopGroup.updateMatrixWorld(true);
      raycaster.setFromCamera(pointerNdc, camera);

      if (stateRef.current.phase === "idle") {
        if (!stateRef.current.allowInteraction || e.pointerType !== "mouse") {
          return;
        }
        if (fbxRoot && raycaster.intersectObject(fbxRoot, true).length > 0) {
          lastTriggerMs = now;
          hoverRef.current.active = false;
          hoverRef.current.nx = 0;
          hoverRef.current.ny = 0;
          callbacksRef.current.onActivate();
        }
        return;
      }

      if (!stateRef.current.isInteractive) return;

      const hits = raycaster.intersectObjects(interactiveHitMeshes, true);
      if (hits.length === 0) {
        lastTriggerMs = now;
        callbacksRef.current.onBackdropClick();
        return;
      }

      lastTriggerMs = now;
      const first = hits[0];
      if (displayMesh && first.object === displayMesh && first.uv) {
        handleScreenHit(first.uv);
      } else if (powerHitMesh && first.object === powerHitMesh) {
        callbacksRef.current.onPowerToggle();
      } else if (trackpadHitMesh && first.object === trackpadHitMesh) {
        callbacksRef.current.onTrackpadClick();
      } else if (keyboardHitMesh && first.object === keyboardHitMesh && first.uv) {
        handleKeyboardUvHit(first.uv);
      }
    };

    dom.addEventListener("pointerdown", onPointerDown, true);
    dom.addEventListener("pointermove", onPointerMove, true);
    dom.addEventListener("pointerleave", onPointerLeave);
    dom.addEventListener("pointercancel", onPointerCancel, true);
    dom.addEventListener("pointerup", onPointerUp, true);

    const resizeObserver = new ResizeObserver(() => {
      const nw = Math.max(1, container.clientWidth);
      const nh = Math.max(1, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    const ledBootColor = new THREE.Color("#A855F7");
    const ledOnColor = new THREE.Color("#38BDF8");
    const ledOffColor = new THREE.Color("#22262E");
    const tempSph = new THREE.Spherical();
    const tempOffset = new THREE.Vector3();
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
      if (!s.isVisible && !s.isExpanded) return;
      const h = hoverRef.current;

      const hoverEnabled =
        isModelReady && !shouldReduceMotion && !s.isExpanded && !h.dragging && h.active;
      const targetRy = hoverEnabled ? h.nx * 0.11 : 0;
      const targetRx = hoverEnabled ? h.ny * 0.055 : 0;
      const targetPx = hoverEnabled ? h.nx * 0.065 : 0;
      const targetPy = hoverEnabled ? -h.ny * 0.03 : 0;

      if (shouldReduceMotion) {
        springPos.rx = 0;
        springPos.ry = 0;
        springPos.px = 0;
        springPos.py = 0;
      } else {
        updateSpring("rx", targetRx, 85, 18.5, dt);
        updateSpring("ry", targetRy, 85, 18.5, dt);
        updateSpring("px", targetPx, 85, 18.5, dt);
        updateSpring("py", targetPy, 85, 18.5, dt);
      }

      const idleFloatY =
        isModelReady && !shouldReduceMotion && s.powerState !== "off" && !s.isExpanded
          ? Math.sin(elapsed * 1.05) * 0.03
          : 0;

      laptopGroup.rotation.x = springPos.rx;
      laptopGroup.rotation.y = springPos.ry;
      laptopGroup.position.x = springPos.px;
      laptopGroup.position.y = damp(
        laptopGroup.position.y,
        idleFloatY + springPos.py,
        10,
        dt
      );

      // Show desk & props ONLY in expanded interactive view
      const targetDeskOpacity =
        s.phase === "expanding" || s.phase === "interactive" ? 1 : 0;
      if (shouldReduceMotion) {
        deskOpacity = targetDeskOpacity;
      } else {
        deskOpacity = damp(
          deskOpacity,
          targetDeskOpacity,
          targetDeskOpacity > deskOpacity ? 7.2 : 8.5,
          dt
        );
        if (Math.abs(deskOpacity - targetDeskOpacity) < 0.004) {
          deskOpacity = targetDeskOpacity;
        }
      }
      deskScene.setOpacity(deskOpacity);
      const heroShadowAlpha = isModelReady ? Math.max(0, 1 - deskOpacity) : 0;
      contactShadow.visible = heroShadowAlpha > 0.004;
      contactShadowMat.opacity = heroShadowAlpha;

      const sheenTargetX = hoverEnabled ? h.nx * 2.4 : 0.4;
      const sheenTargetY = hoverEnabled ? 2.4 - h.ny * 1.1 : 2.6;
      const sheenTargetInt = hoverEnabled ? 0.5 : 0.0;
      sheenLight.position.x = damp(sheenLight.position.x, sheenTargetX, 7.5, dt);
      sheenLight.position.y = damp(sheenLight.position.y, sheenTargetY, 7.5, dt);
      sheenLight.intensity = damp(sheenLight.intensity, sheenTargetInt, 6.5, dt);

      const isLit = s.powerState === "on" || s.powerState === "booting";
      screenMat.emissiveIntensity = damp(
        screenMat.emissiveIntensity,
        isLit ? 0.78 : 0.05,
        8,
        dt
      );
      cyanBounce.intensity = damp(cyanBounce.intensity, isLit ? 0.12 : 0.02, 7, dt);
      purpleBounce.intensity = damp(purpleBounce.intensity, isLit ? 0.1 : 0.02, 7, dt);

      if (s.powerState === "booting") {
        powerLedMat.emissive.copy(ledBootColor);
        powerLedMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 8) * 0.7;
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

      const tween = cameraTweenRef.current;
      if (tween.active) {
        if (shouldReduceMotion) {
          tempOffset.setFromSpherical(tween.toSph);
          camera.position.copy(tween.toTarget).add(tempOffset);
          controls.target.copy(tween.toTarget);
          tween.active = false;
          if (tween.notifyAligned) {
            tween.notifyAligned = false;
            callbacksRef.current.onFrontAligned();
          }
        } else {
          const rawT = Math.min(1, Math.max(0, (now - tween.startMs) / tween.durationMs));
          const eased =
            rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
          tempSph.radius = THREE.MathUtils.lerp(tween.fromSph.radius, tween.toSph.radius, eased);
          tempSph.phi = THREE.MathUtils.lerp(tween.fromSph.phi, tween.toSph.phi, eased);
          tempSph.theta = tween.fromSph.theta + tween.deltaTheta * eased;
          tempOffset.setFromSpherical(tempSph);
          controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);
          camera.position.copy(controls.target).add(tempOffset);
          if (rawT >= 1) {
            tempOffset.setFromSpherical(tween.toSph);
            camera.position.copy(tween.toTarget).add(tempOffset);
            controls.target.copy(tween.toTarget);
            tween.active = false;
            if (tween.notifyAligned) {
              tween.notifyAligned = false;
              callbacksRef.current.onFrontAligned();
            }
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      if (envIdleHandle !== null) idleWindow.cancelIdleCallback?.(envIdleHandle);
      if (envTimer !== null) window.clearTimeout(envTimer);
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("end", onControlEnd);
      dom.removeEventListener("webglcontextlost", onContextLost);
      dom.removeEventListener("pointerdown", onPointerDown, true);
      dom.removeEventListener("pointermove", onPointerMove, true);
      dom.removeEventListener("pointerleave", onPointerLeave);
      dom.removeEventListener("pointercancel", onPointerCancel, true);
      dom.removeEventListener("pointerup", onPointerUp, true);
      controls.dispose();
      deskScene.dispose();
      scene.remove(deskScene.group);
      disposeObjectResources(scene);
      loadedTextures.forEach((t) => t.dispose());
      renderer.dispose();
      envTex?.dispose();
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
  }, [shouldReduceMotion]);

  return (
    <div className="relative h-full w-full">
      <div
        ref={mountRef}
        role={allowInteraction ? "button" : "img"}
        tabIndex={allowInteraction && !isExpanded ? 0 : -1}
        aria-label={
          allowInteraction
            ? "Interactive 3D HP Victus laptop — drag to rotate 360 degrees, click to interact"
            : "3D HP Victus laptop displaying Shriyansh Soni's portfolio — drag to rotate 360 degrees"
        }
        onKeyDown={(event) => {
          if (
            allowInteraction &&
            !isExpanded &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            callbacksRef.current.onActivate();
          }
        }}
        className={`h-full w-full touch-none border-0 outline-none focus:outline-none focus-visible:outline-1 focus-visible:outline-offset-[-8px] focus-visible:outline-[#D7E2EA]/25 transition-opacity duration-300 ${
          modelReady ? "opacity-100" : "opacity-0"
        } ${isExpanded ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
      />
    </div>
  );
}
