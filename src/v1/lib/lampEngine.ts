import * as THREE from "three";
import { SECTION_CONFIG, SECTION_ORDER, type SectionKey } from "../data/sections";

export interface LampProjection {
  key: SectionKey;
  x: number;
  y: number;
}

export interface LampEngineOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  readout: HTMLElement;
  onProject: (projection: LampProjection) => void;
}

export interface LampEngine {
  setLit: (lit: boolean) => void;
  setHueColor: (hueDeg: number, satStr: string, lightStr: string) => void;
  resetView: () => void;
  dispose: () => void;
}

interface Insect {
  holder: THREE.Group;
  angle: number;
  radius: number;
  yBase: number;
  speed: number;
  bobFreq: number;
  phase: number;
}

const NOOP_ENGINE: LampEngine = {
  setLit: () => {},
  setHueColor: () => {},
  resetView: () => {},
  dispose: () => {},
};

/**
 * Faithful port of the standalone 360° Three.js desk-lamp scene.
 * The engine owns the WebGL renderer, drag-to-rotate controls, the lamp rig,
 * animated beam / insects and the screen projection of the five cord anchors.
 */
export function createLampEngine({
  canvas,
  stage,
  readout,
  onProject,
}: LampEngineOptions): LampEngine {
  if (typeof window === "undefined") return NOOP_ENGINE;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.35, 9.2);
  camera.lookAt(0, 0.1, 0);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return NOOP_ENGINE;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const ambientLight = new THREE.AmbientLight(0x9fb0c8, 0.65);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.35);
  keyLight.position.set(4.5, 6.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const coolBackLight = new THREE.DirectionalLight(0x64748b, 0.85);
  coolBackLight.position.set(-5.0, 3.0, -4.5);
  scene.add(coolBackLight);

  const underFillLight = new THREE.DirectionalLight(0x334155, 0.45);
  underFillLight.position.set(0, -5.0, 3.0);
  scene.add(underFillLight);

  const lampPivot = new THREE.Group();
  scene.add(lampPivot);

  const bodyMetalMat = new THREE.MeshStandardMaterial({ color: 0x22262d, metalness: 0.78, roughness: 0.32 });
  const darkJointMat = new THREE.MeshStandardMaterial({ color: 0x15181d, metalness: 0.85, roughness: 0.26 });
  const shadeOuterMat = new THREE.MeshStandardMaterial({
    color: 0x272c34,
    metalness: 0.72,
    roughness: 0.28,
    side: THREE.FrontSide,
  });
  const shadeInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.0,
    metalness: 0.25,
    roughness: 0.55,
    side: THREE.BackSide,
  });
  const rimAccentMat = new THREE.MeshStandardMaterial({
    color: 0x9c8862,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.05,
    metalness: 0.88,
    roughness: 0.22,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0x242830,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.0,
    roughness: 0.15,
    metalness: 0.1,
  });

  function createStrutBetween(p1: THREE.Vector3, p2: THREE.Vector3, radius: number, material: THREE.Material) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geom = new THREE.CylinderGeometry(radius, radius, len, 20);
    const mesh = new THREE.Mesh(geom, material);
    mesh.position.copy(p1).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  const baseGroup = new THREE.Group();
  baseGroup.position.set(-0.35, -2.05, 0);
  lampPivot.add(baseGroup);

  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(0.95, 0.06),
    new THREE.Vector2(0.84, 0.15),
    new THREE.Vector2(0.32, 0.21),
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.0, 0.34),
  ];
  const baseGeom = new THREE.LatheGeometry(baseProfile, 48);
  const baseMesh = new THREE.Mesh(baseGeom, bodyMetalMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseGroup.add(baseMesh);

  const baseRimGeom = new THREE.TorusGeometry(0.84, 0.016, 14, 48);
  baseRimGeom.rotateX(Math.PI / 2);
  const baseRimMesh = new THREE.Mesh(baseRimGeom, rimAccentMat);
  baseRimMesh.position.y = 0.15;
  baseGroup.add(baseRimMesh);

  const floorGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
  });
  const floorGlowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 48), floorGlowMat);
  floorGlowDisc.rotation.x = -Math.PI / 2;
  floorGlowDisc.position.set(0.15, -0.02, 0);
  baseGroup.add(floorGlowDisc);

  const pBaseStem = new THREE.Vector3(-0.35, -1.73, 0);
  const pElbow = new THREE.Vector3(-0.82, -0.15, 0);
  const pNeck = new THREE.Vector3(-0.18, 1.38, 0);

  lampPivot.add(createStrutBetween(pBaseStem, pElbow, 0.072, bodyMetalMat));
  lampPivot.add(
    createStrutBetween(
      new THREE.Vector3(pBaseStem.x + 0.09, pBaseStem.y + 0.02, 0.05),
      new THREE.Vector3(pElbow.x + 0.09, pElbow.y + 0.02, 0.05),
      0.022,
      rimAccentMat,
    ),
  );

  const elbowGroup = new THREE.Group();
  elbowGroup.position.copy(pElbow);
  const elbowDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.24, 28).rotateX(Math.PI / 2),
    darkJointMat,
  );
  elbowGroup.add(elbowDrum);
  const elbowCapFront = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 12, 32), rimAccentMat);
  elbowCapFront.position.z = 0.12;
  elbowGroup.add(elbowCapFront);
  const elbowCapBack = elbowCapFront.clone();
  elbowCapBack.position.z = -0.12;
  elbowGroup.add(elbowCapBack);
  lampPivot.add(elbowGroup);

  lampPivot.add(createStrutBetween(pElbow, pNeck, 0.065, bodyMetalMat));
  lampPivot.add(
    createStrutBetween(
      new THREE.Vector3(pElbow.x + 0.08, pElbow.y + 0.02, -0.05),
      new THREE.Vector3(pNeck.x + 0.08, pNeck.y + 0.02, -0.05),
      0.02,
      rimAccentMat,
    ),
  );

  const neckJoint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.2, 24).rotateX(Math.PI / 2),
    darkJointMat,
  );
  neckJoint.position.copy(pNeck);
  lampPivot.add(neckJoint);

  const shadeHeadGroup = new THREE.Group();
  shadeHeadGroup.position.set(0.32, 1.32, 0);
  shadeHeadGroup.rotation.z = -0.38;
  lampPivot.add(shadeHeadGroup);

  const socketMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.28, 24), darkJointMat);
  socketMesh.position.set(-0.18, 0.34, 0);
  socketMesh.rotation.z = 0.36;
  shadeHeadGroup.add(socketMesh);

  const domePoints: THREE.Vector2[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * (Math.PI * 0.5);
    const r = Math.sin(angle) * 0.72;
    const y = Math.cos(angle) * 0.66 - 0.32;
    domePoints.push(new THREE.Vector2(r, y));
  }
  const domeGeom = new THREE.LatheGeometry(domePoints, 48);
  const outerShadeMesh = new THREE.Mesh(domeGeom, shadeOuterMat);
  outerShadeMesh.castShadow = true;
  shadeHeadGroup.add(outerShadeMesh);

  const innerShadeMesh = new THREE.Mesh(domeGeom, shadeInnerMat);
  innerShadeMesh.scale.set(0.985, 0.985, 0.985);
  shadeHeadGroup.add(innerShadeMesh);

  const shadeRimGeom = new THREE.TorusGeometry(0.72, 0.018, 16, 56);
  shadeRimGeom.rotateX(Math.PI / 2);
  const shadeRimMesh = new THREE.Mesh(shadeRimGeom, rimAccentMat);
  shadeRimMesh.position.y = -0.32;
  shadeHeadGroup.add(shadeRimMesh);

  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), bulbMat);
  bulbMesh.position.set(0, -0.14, 0);
  shadeHeadGroup.add(bulbMesh);

  const bulbPointLight = new THREE.PointLight(0xf59e0b, 0.0, 9.5, 1.6);
  bulbPointLight.position.set(0, -0.26, 0);
  shadeHeadGroup.add(bulbPointLight);

  const coneGeom = new THREE.CylinderGeometry(0.68, 2.35, 3.8, 40, 1, true);
  const posAttr = coneGeom.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    const vy = posAttr.getY(i);
    const norm = (vy + 1.9) / 3.8;
    const alpha = Math.pow(norm, 1.85);
    colors.push(alpha, alpha, alpha);
  }
  coneGeom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const beamConeMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    vertexColors: true,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beamConeMesh = new THREE.Mesh(coneGeom, beamConeMat);
  beamConeMesh.position.set(0, -2.22, 0);
  shadeHeadGroup.add(beamConeMesh);

  // Orbiting & fluttering variable-size micro light-insects near the lampshade
  const insectGroup = new THREE.Group();
  shadeHeadGroup.add(insectGroup);

  const insectMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.0 });
  const insectHaloMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const insects: Insect[] = [];
  const coreGeom = new THREE.SphereGeometry(0.011, 8, 8);
  const haloGeom = new THREE.SphereGeometry(0.032, 8, 8);

  for (let i = 0; i < 24; i++) {
    const holder = new THREE.Group();
    const sizeScale = 0.35 + (((i * 37) % 100) / 100) * 0.95;
    const core = new THREE.Mesh(coreGeom, insectMat);
    const halo = new THREE.Mesh(haloGeom, insectHaloMat);
    core.scale.setScalar(sizeScale);
    halo.scale.setScalar(sizeScale);
    holder.add(core);
    holder.add(halo);
    insectGroup.add(holder);

    insects.push({
      holder,
      angle: (i / 24) * Math.PI * 2,
      radius: 0.48 + (i % 6) * 0.19,
      yBase: -0.36 - (i % 5) * 0.34,
      speed: (i % 2 === 0 ? 1 : -1) * (1.15 + (i % 5) * 0.38),
      bobFreq: 2.0 + (i % 4) * 0.7,
      phase: i * 0.65,
    });
  }

  const anchorObjects: Partial<Record<SectionKey, THREE.Object3D>> = {};
  SECTION_ORDER.forEach((key) => {
    const cfg = SECTION_CONFIG[key];
    const anchorObj = new THREE.Object3D();
    anchorObj.position.set(cfg.localAnchor[0], cfg.localAnchor[1], cfg.localAnchor[2]);
    shadeHeadGroup.add(anchorObj);
    anchorObjects[key] = anchorObj;
  });

  let rotX = 0;
  let rotY = 0;
  let targetRotX = 0;
  let targetRotY = 0;
  let velX = 0;
  let velY = 0;
  let isDragging3D = false;
  let prevX = 0;
  let prevY = 0;

  function updateAngleReadout() {
    const yawDeg = Math.round(((rotY * 180) / Math.PI) % 360);
    const pitchDeg = Math.round(((rotX * 180) / Math.PI) % 360);
    if (Math.abs(yawDeg) < 2 && Math.abs(pitchDeg) < 2) {
      readout.textContent = "360° 3D • Drag lamp";
    } else {
      const yStr = `${yawDeg >= 0 ? "+" : ""}${yawDeg}°`;
      const pStr = `${pitchDeg >= 0 ? "+" : ""}${pitchDeg}°`;
      readout.textContent = `360° ${yStr} / ${pStr} • Reset`;
    }
  }

  function onPointerDown(e: PointerEvent) {
    const target = e.target as Element | null;
    if (target && target.closest(".pull-cord-interactive")) return;
    isDragging3D = true;
    stage.classList.add("is-rotating");
    prevX = e.clientX;
    prevY = e.clientY;
    velX = 0;
    velY = 0;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture can fail for synthetic events; drag still works.
    }
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDragging3D) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    const deltaYaw = dx * 0.012;
    const deltaPitch = dy * 0.012;
    targetRotY += deltaYaw;
    targetRotX += deltaPitch;
    velY = deltaYaw * 0.65;
    velX = deltaPitch * 0.65;
  }

  function endDrag3D(e?: PointerEvent) {
    if (!isDragging3D) return;
    isDragging3D = false;
    stage.classList.remove("is-rotating");
    if (e && e.pointerId !== undefined) {
      try {
        if (stage.hasPointerCapture(e.pointerId)) {
          stage.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors.
      }
    }
  }

  function onPointerCancel(e: PointerEvent) {
    endDrag3D(e);
  }

  function resetView() {
    const twoPi = Math.PI * 2;
    rotY = ((rotY % twoPi) + twoPi) % twoPi;
    if (rotY > Math.PI) rotY -= twoPi;
    rotX = ((rotX % twoPi) + twoPi) % twoPi;
    if (rotX > Math.PI) rotX -= twoPi;
    targetRotX = 0;
    targetRotY = 0;
    velX = 0;
    velY = 0;
  }

  function onDoubleClick(e: MouseEvent) {
    const target = e.target as Element | null;
    if (target && target.closest(".pull-cord-interactive")) return;
    resetView();
  }

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", endDrag3D);
  stage.addEventListener("pointercancel", onPointerCancel);
  stage.addEventListener("dblclick", onDoubleClick);

  const tempVec = new THREE.Vector3();
  function projectPullCordsToScreen() {
    const projected: { key: SectionKey; sx: number; sy: number }[] = [];
    SECTION_ORDER.forEach((key) => {
      const anchorObj = anchorObjects[key];
      if (!anchorObj) return;
      anchorObj.getWorldPosition(tempVec);
      tempVec.project(camera);

      const normX = (tempVec.x * 0.5 + 0.5) * 1.28 - 0.14;
      const normY = (-tempVec.y * 0.5 + 0.5) * 1.28 - 0.14;
      const sx = normX * 340;
      const sy = normY * 430;
      projected.push({ key, sx, sy });
    });

    projected.sort((a, b) => a.sx - b.sx);
    const minGap = 19;
    for (let i = 1; i < projected.length; i++) {
      if (projected[i].sx - projected[i - 1].sx < minGap) {
        projected[i].sx = projected[i - 1].sx + minGap;
      }
    }
    const avgBefore = projected.reduce((acc, p) => acc + p.sx, 0) / projected.length;
    projected.forEach((p) => {
      const clampedX = Math.max(24, Math.min(316, p.sx - (avgBefore - p.sx) * 0.05));
      const clampedY = Math.max(36, Math.min(340, p.sy));
      onProject({ key: p.key, x: clampedX, y: clampedY });
    });
  }

  function resizeRenderer() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }
  }
  window.addEventListener("resize", resizeRenderer);
  resizeRenderer();

  let litTarget = 0;
  let litCurrent = 0;
  const activeColor = new THREE.Color(0xf59e0b);

  function setLit(lit: boolean) {
    litTarget = lit ? 1 : 0;
  }

  function setHueColor(hueDeg: number, satStr: string, lightStr: string) {
    const s = parseFloat(satStr) / 100;
    const l = parseFloat(lightStr) / 100;
    activeColor.setHSL((((hueDeg % 360) + 360) % 360) / 360, s, l);
  }

  let rafId = 0;
  let disposed = false;
  const clock = new THREE.Clock();
  const bodyBaseColor = new THREE.Color(0x242830);

  function animate3D() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate3D);
    const elapsed = clock.getElapsedTime();

    if (!isDragging3D) {
      targetRotY += velY;
      targetRotX += velX;
      velY *= 0.92;
      velX *= 0.92;
    }

    rotY += (targetRotY - rotY) * 0.22;
    rotX += (targetRotX - rotX) * 0.22;

    lampPivot.rotation.order = "YXZ";
    lampPivot.rotation.y = rotY;
    lampPivot.rotation.x = rotX;
    lampPivot.updateMatrixWorld(true);

    litCurrent += (litTarget - litCurrent) * 0.14;

    bulbMat.emissive.copy(activeColor);
    bulbMat.emissiveIntensity = litCurrent * 3.4;
    bulbMat.color.lerpColors(bodyBaseColor, activeColor, litCurrent * 0.75);

    shadeInnerMat.emissive.copy(activeColor);
    shadeInnerMat.emissiveIntensity = litCurrent * 1.45;

    rimAccentMat.emissive.copy(activeColor);
    rimAccentMat.emissiveIntensity = 0.05 + litCurrent * 0.85;

    bulbPointLight.color.copy(activeColor);
    bulbPointLight.intensity = litCurrent * 3.6;

    beamConeMat.color.copy(activeColor);
    beamConeMat.opacity = litCurrent * 0.24;

    floorGlowMat.color.copy(activeColor);
    floorGlowMat.opacity = 0.04 + litCurrent * 0.28;

    insectMat.color.copy(activeColor).lerp(new THREE.Color(0xffffff), 0.45);
    insectMat.opacity = litCurrent * 0.95;
    insectHaloMat.color.copy(activeColor);
    insectHaloMat.opacity = litCurrent * 0.55;

    for (let i = 0; i < insects.length; i++) {
      const ins = insects[i];
      const a = ins.angle + elapsed * ins.speed;
      const radialPulse = ins.radius + Math.sin(elapsed * 2.1 + ins.phase) * 0.14;
      ins.holder.position.set(
        Math.cos(a) * radialPulse,
        ins.yBase + Math.sin(elapsed * ins.bobFreq + ins.phase) * 0.16,
        Math.sin(a) * radialPulse,
      );
      const flutter = 0.8 + Math.sin(elapsed * 30 + ins.phase) * 0.25;
      ins.holder.scale.set(flutter, 1, flutter);
    }

    projectPullCordsToScreen();
    updateAngleReadout();
    renderer.render(scene, camera);
  }

  animate3D();

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    stage.removeEventListener("pointerdown", onPointerDown);
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerup", endDrag3D as EventListener);
    stage.removeEventListener("pointercancel", onPointerCancel as EventListener);
    stage.removeEventListener("dblclick", onDoubleClick);
    window.removeEventListener("resize", resizeRenderer);
    stage.classList.remove("is-rotating");

    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) {
        material.forEach((m) => m.dispose());
      } else if (material) {
        material.dispose();
      }
    });
    renderer.dispose();
  }

  return { setLit, setHueColor, resetView, dispose };
}
