import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  BRAND_COLORS,
  BRAND_MARK,
} from "../../../core/constants/brand.constants";
import { asset } from "../../../core/utils/asset.util";

// The printer stays still; only paper moves. A blank sheet drops in from above the scene (behind the
// navbar), lands on the rear tray and is pulled in while, at the same pace, the printed sheet comes out
// of the front slot (sparks pop). Once released, a gust of air lifts it and it falls "dancing" like a
// leaf, out through the bottom of the scene and into the <SectionFade>.
//
// Two meshes stand for the two halves of the same sheet: `feed` (blank, hidden below the top face)
// and `output` (printed, hidden behind the front slot). Each is a subdivided plane whose vertices are
// pushed along its normal every frame, so the paper bends, curls and ripples.

const STAGE_ROTATION_Y = -0.62;

// Printer geometry, in printer-local units. The body is centered on the origin.
const BODY = { width: 4.4, height: 1.9, depth: 2.7 };
const TOP_Y = BODY.height / 2;
const SLOT_Z = -0.95; // rear feed slot, on the top face
const FRONT_Z = 1.45; // front face of the output cavity
const OUTPUT_Y = -0.12; // height the printed sheet comes out at

// A4-like sheet, subdivided so it can bend.
const SHEET = { width: 2.4, length: 3.4, columns: 12, rows: 18 };

// Rear tray leans back 60° from the floor. `TRAY_DIR` points up the tray, `TRAY_NORMAL` out of its face.
const TRAY_ANGLE = Math.PI / 3;
const TRAY_LENGTH = 1.5;
const TRAY_DIR = new THREE.Vector3(
  0,
  Math.sin(TRAY_ANGLE),
  -Math.cos(TRAY_ANGLE),
);
const TRAY_NORMAL = new THREE.Vector3(
  0,
  Math.cos(TRAY_ANGLE),
  Math.sin(TRAY_ANGLE),
);
const TRAY_TILT_X = -(Math.PI / 2 - TRAY_ANGLE); // rotation.x that lays a plane on the tray
const SLOT_POINT = new THREE.Vector3(0, TOP_Y + 0.02, SLOT_Z);
const TRAY_GAP = 0.15; // sheet's bottom edge to the slot, when resting on the tray
// Sheet height above the tray plate's center plane (plate is 0.07 thick). Kept constant along the whole
// feed path so the sheet slides on the plate's face instead of sinking behind it.
const TRAY_LIFT = 0.07;

// Where the sparks burst from: upper left corner of the front slot (printer-local).
const SPARKS_POINT = new THREE.Vector3(-1.95, 0.75, FRONT_Z);

// Camera framing: constant on-screen scale, but the printer is never cropped sideways.
const CAMERA_POSITION = new THREE.Vector3(0, 4.2, 12.5);
const CAMERA_TARGET = new THREE.Vector3(0, -0.2, 0.6);
const CAMERA_DISTANCE = CAMERA_POSITION.distanceTo(CAMERA_TARGET);
const UNITS_PER_PIXEL = 0.009;
const MIN_HALF_WIDTH = 3.8;
// The render loop pauses when less than this fraction of the scene is visible.
const MIN_VISIBLE = 0.3;
// Vertical position of the printer when there is no text beside it to align with (stacked layout).
const DEFAULT_ANCHOR_Y = 0.42;

// ---------------------------------------------------------------------------------------------------
// Motion helpers

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeInQuad = (t: number) => t * t;

type Pose = { position: THREE.Vector3; quaternion: THREE.Quaternion };

const pose = (position: THREE.Vector3, rx: number, ry = 0, rz = 0): Pose => ({
  position,
  quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
});

const placeBetween = (
  sheet: THREE.Object3D,
  from: Pose,
  to: Pose,
  t: number,
) => {
  sheet.position.lerpVectors(from.position, to.position, t);
  sheet.quaternion.slerpQuaternions(from.quaternion, to.quaternion, t);
};

const ON_TRAY = SLOT_POINT.clone()
  .addScaledVector(TRAY_DIR, SHEET.length / 2 + TRAY_GAP)
  .addScaledVector(TRAY_NORMAL, TRAY_LIFT);

const POSES = {
  // High above the tray, on the tray's own line, so the sheet comes straight down into it.
  start: pose(
    ON_TRAY.clone().addScaledVector(TRAY_DIR, 8),
    TRAY_TILT_X,
    0,
    0.25,
  ),
  // Lying on the rear tray, bottom edge just above the slot.
  onTray: pose(ON_TRAY, TRAY_TILT_X),
  // Fully pulled in (below the top face, hidden by the clipping plane).
  fed: pose(
    SLOT_POINT.clone()
      .addScaledVector(TRAY_DIR, -(SHEET.length / 2 + 0.1))
      .addScaledVector(TRAY_NORMAL, TRAY_LIFT),
    TRAY_TILT_X,
  ),
  // Face up, still inside the body, about to come out of the front slot.
  inside: pose(
    new THREE.Vector3(0, OUTPUT_Y, FRONT_Z - SHEET.length / 2 - 0.05),
    -Math.PI / 2,
  ),
  // Fully out, its back edge just leaving the slot.
  out: pose(
    new THREE.Vector3(0, OUTPUT_Y, FRONT_Z + SHEET.length / 2 + 0.1),
    -Math.PI / 2 + 0.06,
  ),
};
const FEED_DISTANCE = POSES.onTray.position.distanceTo(POSES.fed.position);

/** Context for a sheet's bend function: `progress` in the step, `time` in seconds (for ripples). */
type BendContext = { progress: number; time: number; sheet: THREE.Object3D };

type Track = {
  /** Sets the sheet's pose for `progress` (0..1) in the step. */
  place: (progress: number, sheet: THREE.Object3D) => void;
  /** Displacement along the sheet's normal for the vertex at (x, y) of the flat sheet. */
  bend?: (x: number, y: number, context: BendContext) => number;
  opacity?: (progress: number) => number;
};

// --- Paper shapes ----------------------------------------------------------------------------------

/** On the tray, the part above the tray's top end flops backward under its own weight. */
const trayCurl = (y: number, slid: number) => {
  const trayEnd = -SHEET.length / 2 + (TRAY_LENGTH - TRAY_GAP) + slid;
  return -0.12 * Math.max(0, y - trayEnd) ** 2;
};

/** Coming out of the slot, the free part sags a little and ripples in the printer's airflow. */
const outputSag = (x: number, y: number, slotY: number, time: number) => {
  const outside = Math.max(0, slotY - y); // distance from the slot along the sheet
  return (
    -0.05 * outside ** 2 +
    0.04 * Math.sin(2.5 * x + 7 * time) * (outside / SHEET.length)
  );
};

/** Free paper in the air: a ripple running along the sheet plus a slow side-to-side cupping. */
const airRipple = (x: number, y: number, time: number, amount: number) =>
  amount *
  (0.22 *
    Math.sin(2.2 * y - 11 * time) *
    (0.6 + 0.4 * Math.sin(1.5 * x + 3 * time)) +
    0.08 * x * x * Math.sin(4 * time));

// --- Tracks ----------------------------------------------------------------------------------------

const flutter = new THREE.Quaternion();
const flutterEuler = new THREE.Euler();

const DROP_IN: Track = {
  place: (progress, sheet) => {
    const t = easeOutCubic(progress);
    placeBetween(sheet, POSES.start, POSES.onTray, t);
    // Drifting down: small sideways sway plus a wobble that settles on landing.
    const settle = 1 - t;
    sheet.position.x += Math.sin(progress * Math.PI * 2) * 0.35 * settle;
    flutterEuler.set(
      Math.sin(progress * 10) * 0.12 * settle,
      0,
      Math.sin(progress * 7) * 0.14 * settle,
    );
    sheet.quaternion.multiply(flutter.setFromEuler(flutterEuler));
  },
  bend: (x, y, { progress, time }) => {
    const t = easeOutCubic(progress);
    return lerp(airRipple(x, y, time, 1 - t), trayCurl(y, 0), t);
  },
};

const ON_TRAY_REST: Track = {
  place: (_, sheet) => placeBetween(sheet, POSES.onTray, POSES.onTray, 0),
  bend: (_, y) => trayCurl(y, 0),
};

// While printing, both halves move at the same steady pace; the output starts slightly later
// (the paper's path inside the printer).
const PRINT_EASE = easeInOutSine;
const OUTPUT_DELAY = 0.12;
const outputProgress = (progress: number) =>
  PRINT_EASE(clamp((progress - OUTPUT_DELAY) / (1 - OUTPUT_DELAY), 0, 1));

const FEEDING: Track = {
  place: (progress, sheet) =>
    placeBetween(sheet, POSES.onTray, POSES.fed, PRINT_EASE(progress)),
  bend: (_, y, { progress }) =>
    trayCurl(y, PRINT_EASE(progress) * FEED_DISTANCE),
};

const slotY = (sheet: THREE.Object3D) => sheet.position.z - FRONT_Z;

const PRINTING: Track = {
  place: (progress, sheet) =>
    placeBetween(sheet, POSES.inside, POSES.out, outputProgress(progress)),
  bend: (x, y, { time, sheet }) => outputSag(x, y, slotY(sheet), time),
};

// Released: a gust lifts it up and forward, then it falls swinging side to side like a leaf.
const DANCE_SWINGS = 1.25;
const RELEASED_SLOT_Y = POSES.out.position.z - FRONT_Z;
const danceEuler = new THREE.Euler();

const DANCING: Track = {
  place: (progress, sheet) => {
    const gust = Math.sin(Math.PI * clamp(progress / 0.5, 0, 1));
    const fall = easeInQuad(clamp((progress - 0.25) / 0.75, 0, 1));
    const swingIn = smoothstep(progress, 0.08, 0.4);
    const swing = 2 * Math.PI * DANCE_SWINGS * progress;
    const start = POSES.out.position;

    sheet.position.set(
      start.x + 1.4 * Math.sin(swing) * swingIn,
      start.y + 1.3 * gust - 8.5 * fall,
      start.z + 3 * easeOutCubic(progress),
    );
    danceEuler.set(
      -Math.PI / 2 + 0.06 - 0.45 * gust + 0.8 * smoothstep(progress, 0.45, 1),
      0.5 * progress,
      // Banks into the swing like a falling leaf: roll follows the sideways speed (cos of the sway).
      -0.5 * Math.cos(swing) * swingIn,
      "YXZ",
    );
    sheet.quaternion.setFromEuler(danceEuler);
  },
  bend: (x, y, { progress, time }) =>
    lerp(
      outputSag(x, y, RELEASED_SLOT_Y, time),
      airRipple(x, y, time, 1),
      smoothstep(progress, 0, 0.2),
    ),
  opacity: (progress) => 1 - smoothstep(progress, 0.7, 1),
};

type Step = {
  duration: number;
  feed?: Track; // blank half (rear)
  output?: Track; // printed half (front)
  printing?: boolean; // status light blinks
  sparksAt?: number; // progress in the step when the sparks burst
};

// One print cycle, in seconds.
const TIMELINE: Step[] = [
  { duration: 1.8, feed: DROP_IN },
  { duration: 0.4, feed: ON_TRAY_REST },
  {
    duration: 2.8,
    feed: FEEDING,
    output: PRINTING,
    printing: true,
    sparksAt: 0.3,
  },
  { duration: 3, output: DANCING },
  { duration: 0.5 },
];
const CYCLE = TIMELINE.reduce((total, step) => total + step.duration, 0);

// With reduced motion the scene is a single frame: the printed sheet resting in front of the printer.
const STATIC_FRAME: Step = {
  duration: 1,
  output: {
    place: (_, sheet) => placeBetween(sheet, POSES.out, POSES.out, 0),
    bend: (x, y) => outputSag(x, y, RELEASED_SLOT_Y, 0),
  },
};

function findStep(elapsed: number) {
  let time = elapsed % CYCLE;
  let index = 0;
  while (time > TIMELINE[index].duration) {
    time -= TIMELINE[index].duration;
    index += 1;
  }
  const step = TIMELINE[index];
  return { step, progress: time / step.duration };
}

// ---------------------------------------------------------------------------------------------------
// Meshes

/** Sheet faces: blank while feeding, with the brand mark and a few "text lines" once printed. */
function createSheetTexture(printed: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 724;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = BRAND_COLORS.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (printed) {
    const markWidth = 260;
    const scale = markWidth / BRAND_MARK.width;
    ctx.save();
    ctx.translate((canvas.width - markWidth) / 2, 120);
    ctx.scale(scale, scale);
    for (const path of BRAND_MARK.paths) {
      ctx.fillStyle = path.fill;
      ctx.fill(new Path2D(path.d), "evenodd");
    }
    ctx.restore();

    ctx.fillStyle = BRAND_COLORS.ink;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.roundRect(96, 400, 320, 24, 12);
    ctx.fill();
    ctx.globalAlpha = 0.25;
    [0, 1, 2, 3].forEach((line) => {
      ctx.beginPath();
      ctx.roundRect(96, 460 + line * 40, line === 3 ? 200 : 320, 14, 7);
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A bendable sheet: subdivided plane that remembers its flat vertex positions. */
function createSheet(printed: boolean, clipPlane: THREE.Plane) {
  const geometry = new THREE.PlaneGeometry(
    SHEET.width,
    SHEET.length,
    SHEET.columns,
    SHEET.rows,
  );
  const flat = Float32Array.from(geometry.attributes.position.array);
  const texture = createSheetTexture(printed);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.9,
    side: THREE.DoubleSide,
    transparent: true,
    clippingPlanes: [clipPlane],
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; // bends past the flat plane's bounding sphere
  mesh.visible = false;

  const context: BendContext = { progress: 0, time: 0, sheet: mesh };

  /** Poses and bends the sheet for `track` at `progress`; hides it when there is no track. */
  const update = (track: Track | undefined, progress: number, time: number) => {
    mesh.visible = Boolean(track);
    if (!track) return;
    track.place(progress, mesh);
    material.opacity = track.opacity?.(progress) ?? 1;

    const position = geometry.attributes.position;
    context.progress = progress;
    context.time = time;
    for (let index = 0; index < position.count; index += 1) {
      const x = flat[index * 3];
      const y = flat[index * 3 + 1];
      position.setZ(index, track.bend?.(x, y, context) ?? 0);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  return { mesh, texture, update };
}

function createPrinter() {
  const printer = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.ink,
    roughness: 0.42,
    metalness: 0.12,
  });
  const black = new THREE.MeshStandardMaterial({
    color: 0x0d0d0d,
    roughness: 0.8,
  });

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(BODY.width, BODY.height, BODY.depth, 6, 0.3),
    dark,
  );
  printer.add(body);

  // Rear feed slot on the top face.
  const slot = new THREE.Mesh(
    new RoundedBoxGeometry(SHEET.width + 0.4, 0.1, 0.32, 3, 0.04),
    black,
  );
  slot.position.set(0, TOP_Y, SLOT_Z);
  printer.add(slot);

  // Rear tray: short leaning plate with two side guides (the sheet sticks out above it).
  const tray = new THREE.Group();
  tray.rotation.x = TRAY_TILT_X;
  tray.position.copy(SLOT_POINT).addScaledVector(TRAY_DIR, TRAY_LENGTH / 2);
  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(SHEET.width + 0.3, TRAY_LENGTH, 0.07, 3, 0.03),
    dark,
  );
  tray.add(plate);
  for (const side of [-1, 1]) {
    const guide = new THREE.Mesh(
      new RoundedBoxGeometry(0.07, TRAY_LENGTH * 0.7, 0.16, 2, 0.03),
      black,
    );
    guide.position.set(
      side * (SHEET.width / 2 + 0.1),
      -TRAY_LENGTH * 0.1,
      0.08,
    );
    tray.add(guide);
  }
  printer.add(tray);

  // Front cavity the printed sheet comes out of.
  const cavity = new THREE.Mesh(
    new RoundedBoxGeometry(3.7, 0.95, 0.3, 4, 0.12),
    black,
  );
  cavity.position.set(0, 0.2, 1.3);
  printer.add(cavity);

  const button = new THREE.Mesh(
    new RoundedBoxGeometry(0.5, 0.18, 0.05, 3, 0.04),
    black,
  );
  button.position.set(1.7, 0.55, 1.36);
  printer.add(button);

  // Status light: glows while a sheet is being printed.
  const statusLight = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    emissive: BRAND_COLORS.brand400,
    emissiveIntensity: 0,
  });
  const light = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 16, 12),
    statusLight,
  );
  light.position.set(1.2, 0.55, 1.38);
  printer.add(light);

  printer.position.y = 0.2;
  return { printer, statusLight };
}

/** three.js needs WebGL 2; checked once at mount so unsupported browsers get the static fallback. */
function supportsWebGL2() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** Shown when WebGL is unavailable (old browser, disabled GPU acceleration). */
function StaticFallback({ className }: { className: string }) {
  return (
    <div className={`grid place-items-center ${className}`}>
      <img
        src={asset("assets/images/bapiros-mark.svg")}
        alt="Logo da Bapiros"
        className="w-1/3 max-w-60"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------
// Component

/** Where the printed sheet leaves the bottom of the scene, in px from the container's left edge. */
export type SheetExit = { x: number; width: number };

type PrinterSceneProps = {
  className?: string;
  /** Element to align the printer with vertically (the hero text). Ignored when stacked above the scene. */
  alignTo?: RefObject<HTMLElement | null>;
  /** Called on every resize with the spot where the sheet crosses the bottom edge. */
  onSheetExit?: (exit: SheetExit) => void;
};

// Loaded with React.lazy (see Section_01) so three.js stays out of the main bundle.
export function PrinterScene({
  className = "",
  alignTo,
  onSheetExit,
}: PrinterSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sparksRef = useRef<HTMLImageElement>(null);
  const [webglSupported] = useState(supportsWebGL2);
  // Latest callback without re-running the scene effect.
  const onSheetExitRef = useRef(onSheetExit);
  useEffect(() => {
    onSheetExitRef.current = onSheetExit;
  });

  useEffect(() => {
    const container = containerRef.current;
    const sparks = sparksRef.current;
    if (!container || !sparks || !webglSupported) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // Context creation can still fail (e.g. GPU blocklist); the container just stays empty.
    }
    renderer.localClippingEnabled = true;
    // Phones have 3x screens; past 1.5x the extra pixels cost GPU time nobody notices at this size.
    const compact = window.matchMedia("(max-width: 1023px)").matches;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, compact ? 1.5 : 2),
    );
    // Canvas fills the container (setSize with updateStyle=false); fades in after the first frame.
    Object.assign(renderer.domElement.style, {
      width: "100%",
      height: "100%",
      display: "block",
      opacity: "0",
      transition: "opacity 600ms ease",
    });
    container.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    // The environment map is baked once; the source scene and the generator are freed right away.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTexture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    scene.environment = envTexture;
    scene.environmentIntensity = 0.7;

    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 6, 6);
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.copy(CAMERA_POSITION);
    camera.lookAt(CAMERA_TARGET);

    const stage = new THREE.Group();
    stage.rotation.y = STAGE_ROTATION_Y;
    scene.add(stage);

    const { printer, statusLight } = createPrinter();
    stage.add(printer);
    scene.updateMatrixWorld(true);

    // Clipping planes (world space; the printer never moves) hide the paper inside the body:
    // the feed half below the top face, the output half behind the front slot.
    const feed = createSheet(
      false,
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP_Y).applyMatrix4(
        printer.matrixWorld,
      ),
    );
    const output = createSheet(
      true,
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -FRONT_Z).applyMatrix4(
        printer.matrixWorld,
      ),
    );
    printer.add(feed.mesh, output.mesh);

    const showStep = (step: Step, progress: number, time: number) => {
      feed.update(step.feed, progress, time);
      output.update(step.output, progress, time);
      statusLight.emissiveIntensity = step.printing
        ? 1.2 + Math.sin(time * 9) * 0.8
        : 0;
    };

    const burstSparks = () =>
      sparks.animate(
        [
          { opacity: 0, transform: "scale(0.4) rotate(-12deg)" },
          { opacity: 1, transform: "scale(1.1) rotate(0deg)", offset: 0.25 },
          { opacity: 1, transform: "scale(1)", offset: 0.7 },
          { opacity: 0, transform: "scale(1.05)" },
        ],
        { duration: 1400, easing: "ease-out" },
      );

    const render = () => {
      renderer.render(scene, camera);
      renderer.domElement.style.opacity = "1";
    };

    if (reducedMotion) {
      showStep(STATIC_FRAME, 1, 0);
      sparks.style.opacity = "1";
    }

    // Projects a printer-local point to px inside the container.
    const point = new THREE.Vector3();
    const toScreen = (local: THREE.Vector3, width: number, height: number) => {
      printer.localToWorld(point.copy(local)).project(camera);
      return {
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
      };
    };

    // Walks the dance (flat sheet, close enough) to find where it leaves through the bottom edge.
    const probe = new THREE.Object3D();
    const findSheetExit = (width: number, height: number): SheetExit => {
      const edge = new THREE.Vector3();
      let exit: SheetExit = { x: width / 2, width: 0 };
      for (let progress = 0; progress <= 1; progress += 0.02) {
        DANCING.place(progress, probe);
        probe.updateMatrix();
        const left = toScreen(
          edge.set(-SHEET.width / 2, 0, 0).applyMatrix4(probe.matrix),
          width,
          height,
        );
        const right = toScreen(
          edge.set(SHEET.width / 2, 0, 0).applyMatrix4(probe.matrix),
          width,
          height,
        );
        exit = {
          x: (left.x + right.x) / 2,
          width: Math.max(Math.abs(right.x - left.x), 160),
        };
        if (Math.min(left.y, right.y) >= height) break;
      }
      return exit;
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = container;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const halfHeight = Math.max(
        (height * UNITS_PER_PIXEL) / 2,
        MIN_HALF_WIDTH / camera.aspect,
      );
      camera.fov = THREE.MathUtils.radToDeg(
        2 * Math.atan(halfHeight / CAMERA_DISTANCE),
      );
      camera.clearViewOffset();
      camera.updateProjectionMatrix();

      // Shift the view so the printer's center sits level with the middle of the text beside it.
      let anchorY = height * DEFAULT_ANCHOR_Y;
      const text = alignTo?.current?.getBoundingClientRect();
      const box = container.getBoundingClientRect();
      if (text && text.bottom > box.top) {
        anchorY = clamp(
          text.top + text.height / 2 - box.top,
          height * 0.25,
          height * 0.75,
        );
      }
      const printerY = toScreen(new THREE.Vector3(), width, height).y;
      camera.setViewOffset(width, height, 0, printerY - anchorY, width, height);
      camera.updateProjectionMatrix();

      const spark = toScreen(SPARKS_POINT, width, height);
      const size = sparks.offsetWidth;
      // sparks.svg bursts toward the upper left from about 85% of its box.
      sparks.style.left = `${spark.x - size * 0.85}px`;
      sparks.style.top = `${spark.y - size * 0.85}px`;

      onSheetExitRef.current?.(findSheetExit(width, height));
      render();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    if (alignTo?.current) resizeObserver.observe(alignTo.current);

    // Runs through renderer.setAnimationLoop only while the scene is on screen; elapsed time only
    // advances while running, so it resumes where it stopped instead of jumping.
    let elapsed = 0;
    let lastTime: number | null = null;
    let currentStep: Step | null = null;
    let sparksDone = false;
    const animate = (now: number) => {
      if (lastTime !== null) elapsed += Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const { step, progress } = findStep(elapsed);
      if (step !== currentStep) {
        currentStep = step;
        sparksDone = false;
      }
      if (
        step.sparksAt !== undefined &&
        !sparksDone &&
        progress >= step.sparksAt
      ) {
        sparksDone = true;
        burstSparks();
      }
      showStep(step, progress, elapsed);
      render();
    };
    if (!reducedMotion) animate(0);
    resize();

    // Runs only while a good part of the scene is on screen: once the visitor has scrolled on to the
    // next section, the loop stops instead of competing with that section's animations.
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (reducedMotion) return;
        if (entry.intersectionRatio >= MIN_VISIBLE) {
          lastTime = null;
          renderer.setAnimationLoop(animate);
        } else {
          renderer.setAnimationLoop(null);
        }
      },
      { threshold: [0, MIN_VISIBLE] },
    );
    visibilityObserver.observe(container);

    return () => {
      renderer.setAnimationLoop(null);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      sparks.getAnimations().forEach((animation) => animation.cancel());
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of materials) material.dispose();
        }
      });
      feed.texture.dispose();
      output.texture.dispose();
      envTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [webglSupported, alignTo]);

  if (!webglSupported) return <StaticFallback className={className} />;

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      role="img"
      aria-label="Impressora da Bapiros imprimindo uma folha com o logo"
    >
      <img
        ref={sparksRef}
        src={asset("assets/images/sparks.svg")}
        alt=""
        className="pointer-events-none absolute size-16 opacity-0 sm:size-20"
      />
    </div>
  );
}
