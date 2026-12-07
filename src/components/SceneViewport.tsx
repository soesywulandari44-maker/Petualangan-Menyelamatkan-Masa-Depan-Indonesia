import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MISSION_NODES, MissionNodeData, TREASURE_LOCATION } from '../data/curriculumMissions';
import { soundEngine } from '../audio/soundEngine';
import {
  buildNusantaraWorld,
  terrainHeightAt,
  WATER_LEVEL,
} from '../three/worldBuilder';

export interface VirtualInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward is +1 or -1 depending on stick; here stick up = +1 forward)
  sprint: boolean;
  up: boolean;
  down: boolean;
}

export type NearbyTarget =
  | { kind: 'mission'; node: MissionNodeData; distance: number }
  | { kind: 'treasure'; distance: number }
  | null;

export interface TelemetrySnapshot {
  x: number;
  y: number;
  z: number;
  isUnderwater: boolean;
  speed: number;
}

export interface SceneController {
  teleportTo: (x: number, y: number, z: number) => void;
  resetCamera: () => void;
}

interface SceneViewportProps {
  completedNodeIds: string[];
  treasureUnlocked: boolean;
  treasureOpened: boolean;
  modalOpen: boolean;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  controllerRef: React.MutableRefObject<SceneController | null>;
  onNearbyChange: (target: NearbyTarget) => void;
  onSelectTarget: (target: NearbyTarget) => void;
  onTelemetry: (t: TelemetrySnapshot) => void;
  onNotice: (msg: string) => void;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _vec3 = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _skyColor = new THREE.Color(0x6ec6f5);
const _shallowColor = new THREE.Color(0x0c5478);
const _deepColor = new THREE.Color(0x041a30);
const _activeBg = new THREE.Color();
const _emeraldColor = new THREE.Color(0x10b981);
const _cyanColor = new THREE.Color(0x38bdf8);

export const SceneViewport: React.FC<SceneViewportProps> = ({
  completedNodeIds,
  treasureUnlocked,
  treasureOpened,
  modalOpen,
  virtualInputRef,
  controllerRef,
  onNearbyChange,
  onSelectTarget,
  onTelemetry,
  onNotice,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Sync latest React props into refs so WebGL lifecycle never restarts
  const completedSetRef = useRef<Set<string>>(new Set(completedNodeIds));
  const unlockedRef = useRef(treasureUnlocked);
  const openedRef = useRef(treasureOpened);
  const modalOpenRef = useRef(modalOpen);
  const callbacksRef = useRef({ onNearbyChange, onSelectTarget, onTelemetry, onNotice });

  useEffect(() => {
    completedSetRef.current = new Set(completedNodeIds);
  }, [completedNodeIds]);

  useEffect(() => {
    unlockedRef.current = treasureUnlocked;
  }, [treasureUnlocked]);

  useEffect(() => {
    openedRef.current = treasureOpened;
  }, [treasureOpened]);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  useEffect(() => {
    callbacksRef.current = { onNearbyChange, onSelectTarget, onTelemetry, onNotice };
  }, [onNearbyChange, onSelectTarget, onTelemetry, onNotice]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software-WebGL probe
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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x6ec6f5);
    const fog = new THREE.FogExp2(0x6ec6f5, 0.0085);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.2, 320);

    // 2. Mandatory RoomEnvironment PMREM
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3. Warm/Cool 3-Point Studio & Tropical Sun Lighting
    const hemiLight = new THREE.HemisphereLight(0xbbe7ff, 0x1e3a2f, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
    sunLight.position.set(42, 68, 28);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 175;
    sunLight.shadow.camera.left = -70;
    sunLight.shadow.camera.right = 70;
    sunLight.shadow.camera.top = 70;
    sunLight.shadow.camera.bottom = -70;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.45);
    rimLight.position.set(-48, 24, -40);
    scene.add(rimLight);

    // 4. Build World
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const world = buildNusantaraWorld(scene, maxAniso, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 5. Player Physics & Camera Orbit State
    const playerPos = world.explorer.group.position;
    let playerYaw = 0;
    let velocityY = 0;
    let wasUnderwater = false;
    let camYaw = 0.35;
    let camPitch = 0.38;
    const camDist = 9.5;
    const camCurrentPos = new THREE.Vector3(playerPos.x - 4, playerPos.y + 5, playerPos.z - 8);
    const camLookTarget = new THREE.Vector3().copy(playerPos);

    camera.position.copy(camCurrentPos);
    camera.lookAt(camLookTarget);

    controllerRef.current = {
      teleportTo: (x: number, y: number, z: number) => {
        const gY = terrainHeightAt(x, z);
        playerPos.set(x, Math.max(y, gY + 0.2), z);
        velocityY = 0;
        camCurrentPos.set(playerPos.x - Math.sin(camYaw) * camDist, playerPos.y + 4, playerPos.z - Math.cos(camYaw) * camDist);
      },
      resetCamera: () => {
        camYaw = playerYaw;
        camPitch = 0.38;
      },
    };

    // 6. Input Listeners (Keyboard + Mouse Drag Orbit + Raycast Click)
    const keys: Record<string, boolean> = {};
    let isDragging = false;
    let dragDist = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      keys[e.code] = true;
      if (e.code === 'KeyE') {
        if (lastNearby) {
          callbacksRef.current.onSelectTarget(lastNearby);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (modalOpenRef.current) return;
      isDragging = true;
      dragDist = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || modalOpenRef.current) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      camYaw -= dx * 0.0065;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.005, -0.25, 1.15);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDist < 8 && !modalOpenRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(world.raycastTargets, false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const kind = hitObj.userData.kind;
          if (kind === 'mission') {
            const node = MISSION_NODES.find((n) => n.id === hitObj.userData.nodeId);
            if (node) {
              const handle = world.nodeHandles.find((h) => h.node.id === node.id);
              const d = handle ? playerPos.distanceTo(handle.worldPos) : 99;
              if (d <= 20) {
                callbacksRef.current.onSelectTarget({ kind: 'mission', node, distance: d });
              } else {
                callbacksRef.current.onNotice(
                  `Penanda "${node.shortLabel}" masih berjarak ${Math.round(d)} m. Mendekatlah atau gunakan Peta Misi!`
                );
              }
            }
          } else if (kind === 'treasure') {
            const d = playerPos.distanceTo(world.treasureGroup.position);
            if (d <= 22) {
              callbacksRef.current.onSelectTarget({ kind: 'treasure', distance: d });
            } else {
              callbacksRef.current.onNotice(
                `Peti Harta Karun berjarak ${Math.round(d)} m. Menyelamlah mendekati Bangkai Kapal!`
              );
            }
          }
        }
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    // 7. Animation Loop (Software WebGL Safe)
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastNearby: NearbyTarget = null;
    let lastNearbyKey = '';
    let telemetryTimer = 0;
    let lidAngle = 0;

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
      const rawDelta = clock.getDelta();
      const delta = Math.min(rawDelta, 0.08);
      const elapsed = clock.elapsedTime;

      // ---- A. Player Input & Movement ----
      const vIn = virtualInputRef.current;
      let moveRight = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      let moveFwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);

      if (Math.abs(vIn.moveX) > 0.08 || Math.abs(vIn.moveY) > 0.08) {
        moveRight = vIn.moveX;
        moveFwd = vIn.moveY;
      }

      const wantSprint = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || vIn.sprint);
      const wantUp = Boolean(keys['Space'] || vIn.up);
      const wantDown = Boolean(keys['KeyC'] || keys['KeyQ'] || vIn.down);

      let horizSpeed = 0;
      const isUnderwater = playerPos.y < WATER_LEVEL - 0.35;

      if (isUnderwater !== wasUnderwater) {
        soundEngine.playSplash();
        wasUnderwater = isUnderwater;
      }

      if (!modalOpenRef.current) {
        _forward.set(Math.sin(camYaw), 0, Math.cos(camYaw)).normalize();
        _right.set(-Math.cos(camYaw), 0, Math.sin(camYaw)).normalize();

        _vec3.set(0, 0, 0);
        _vec3.addScaledVector(_forward, moveFwd);
        _vec3.addScaledVector(_right, moveRight);

        const mag = _vec3.length();
        if (mag > 0.05) {
          _vec3.divideScalar(Math.max(1, mag));
          const maxSpd = isUnderwater ? (wantSprint ? 12.5 : 8.2) : wantSprint ? 14.5 : 9.2;
          horizSpeed = maxSpd * Math.min(1, mag);

          playerPos.x += _vec3.x * horizSpeed * delta;
          playerPos.z += _vec3.z * horizSpeed * delta;

          const targetYaw = Math.atan2(_vec3.x, _vec3.z);
          let diff = targetYaw - playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerYaw += diff * Math.min(1, delta * 12);
        }

        // Keep within archipelago bounds [-78, 78] x [-72, 74]
        playerPos.x = THREE.MathUtils.clamp(playerPos.x, -74, 74);
        playerPos.z = THREE.MathUtils.clamp(playerPos.z, -68, 74);

        const groundY = terrainHeightAt(playerPos.x, playerPos.z);

        if (isUnderwater) {
          // Swimming & Diving physics
          let swimVy = 0;
          if (wantUp) swimVy += wantSprint ? 8.5 : 6.5;
          if (wantDown) swimVy -= wantSprint ? 8.5 : 6.5;
          // Gentle neutral buoyancy drift when idle
          if (!wantUp && !wantDown) {
            swimVy = Math.sin(elapsed * 2.2) * 0.25;
          }
          velocityY = THREE.MathUtils.damp(velocityY, swimVy, 7, delta);
          playerPos.y += velocityY * delta;
          if (playerPos.y < groundY + 0.15) {
            playerPos.y = groundY + 0.15;
            velocityY = 0;
          }
        } else {
          // Ground Walking / Running / Jumping physics
          const isGrounded = playerPos.y <= groundY + 0.12;
          if (isGrounded && wantUp) {
            velocityY = 9.4;
          } else if (!isGrounded) {
            velocityY -= 22 * delta;
          } else {
            velocityY = 0;
          }
          playerPos.y += velocityY * delta;
          if (playerPos.y < groundY) {
            playerPos.y = groundY;
            velocityY = 0;
          }
        }
      }

      // ---- B. Explorer Character Procedural Animation ----
      world.explorer.group.rotation.y = playerYaw;
      if (isUnderwater) {
        const pitchGoal = horizSpeed > 0.5 ? 0.85 : 0.25;
        world.explorer.bodyPivot.rotation.x = THREE.MathUtils.damp(
          world.explorer.bodyPivot.rotation.x,
          pitchGoal,
          8,
          delta
        );
        const kick = Math.sin(elapsed * (horizSpeed > 0.5 ? 9.5 : 4.2)) * 0.55;
        world.explorer.legL.rotation.x = kick;
        world.explorer.legR.rotation.x = -kick;
        world.explorer.armL.rotation.x = -0.7 + kick * 0.6;
        world.explorer.armR.rotation.x = -0.7 - kick * 0.6;
      } else {
        world.explorer.bodyPivot.rotation.x = THREE.MathUtils.damp(
          world.explorer.bodyPivot.rotation.x,
          0,
          10,
          delta
        );
        const swingAmp = Math.min(0.75, horizSpeed * 0.065);
        const stride = Math.sin(elapsed * (wantSprint ? 12 : 8.5)) * swingAmp;
        world.explorer.legL.rotation.x = stride;
        world.explorer.legR.rotation.x = -stride;
        world.explorer.armL.rotation.x = -stride * 0.85;
        world.explorer.armR.rotation.x = stride * 0.85;
      }

      // ---- C. Smooth Third-Person Camera (Clamped above Terrain) ----
      const lookH = isUnderwater ? 0.9 : 1.45;
      _lookGoal.set(playerPos.x, playerPos.y + lookH, playerPos.z);
      const horizCamDist = camDist * Math.cos(camPitch);
      const vertCamOffset = camDist * Math.sin(camPitch) + 1.4;
      _camGoal.set(
        playerPos.x - Math.sin(camYaw) * horizCamDist,
        playerPos.y + vertCamOffset,
        playerPos.z - Math.cos(camYaw) * horizCamDist
      );
      const camGround = terrainHeightAt(_camGoal.x, _camGoal.z);
      if (_camGoal.y < camGround + 0.95) {
        _camGoal.y = camGround + 0.95;
      }

      camCurrentPos.x = THREE.MathUtils.damp(camCurrentPos.x, _camGoal.x, 8, delta);
      camCurrentPos.y = THREE.MathUtils.damp(camCurrentPos.y, _camGoal.y, 8, delta);
      camCurrentPos.z = THREE.MathUtils.damp(camCurrentPos.z, _camGoal.z, 8, delta);
      camLookTarget.x = THREE.MathUtils.damp(camLookTarget.x, _lookGoal.x, 11, delta);
      camLookTarget.y = THREE.MathUtils.damp(camLookTarget.y, _lookGoal.y, 11, delta);
      camLookTarget.z = THREE.MathUtils.damp(camLookTarget.z, _lookGoal.z, 11, delta);

      camera.position.copy(camCurrentPos);
      camera.lookAt(camLookTarget);

      // ---- D. Atmospheric & Underwater Depth Transition ----
      const camUnder = camera.position.y < WATER_LEVEL;
      if (camUnder) {
        const depthT = THREE.MathUtils.clamp((-camera.position.y) / 14, 0, 1);
        _activeBg.copy(_shallowColor).lerp(_deepColor, depthT);
        fog.density = THREE.MathUtils.lerp(0.018, 0.032, depthT);
      } else {
        _activeBg.copy(_skyColor);
        fog.density = 0.0072;
      }
      (scene.background as THREE.Color).lerp(_activeBg, Math.min(1, delta * 6));
      fog.color.copy(scene.background as THREE.Color);

      // ---- E. Environmental Animations ----
      // Ocean ripples
      world.waterMesh.position.y = WATER_LEVEL + Math.sin(elapsed * 1.4) * 0.08;

      // PLTB Wind Turbines spinning
      for (let i = 0; i < world.windTurbineRotors.length; i++) {
        world.windTurbineRotors[i].rotation.z -= delta * 2.4;
      }

      // Mount Bromo Volcanic Flare
      world.bromoLight.intensity = 24 + Math.sin(elapsed * 7.5) * 6 + Math.cos(elapsed * 13) * 3;
      const ePos = world.emberPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ePos.count; i++) {
        let ey = ePos.getY(i) + delta * 3.2;
        if (ey > 34) ey = 17 + Math.random() * 2;
        ePos.setY(i, ey);
      }
      ePos.needsUpdate = true;

      // Schooling Fish
      for (let i = 0; i < world.fishData.length; i++) {
        const f = world.fishData[i];
        const ang = elapsed * f.speed + f.phase;
        const fx = f.cx + Math.cos(ang) * f.radius;
        const fz = f.cz + Math.sin(ang) * f.radius;
        const fy = f.cy + Math.sin(elapsed * 1.6 + f.phase) * 0.45;
        _dummy.position.set(fx, fy, fz);
        _dummy.rotation.set(0, -ang, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        world.fishInstances.setMatrixAt(i, _dummy.matrix);
      }
      world.fishInstances.instanceMatrix.needsUpdate = true;

      // Underwater Rising Bubbles
      const bPos = world.bubblePoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < bPos.count; i++) {
        let by = bPos.getY(i) + delta * 2.1;
        if (by > -0.3) by = -15.5;
        bPos.setY(i, by);
      }
      bPos.needsUpdate = true;

      // Mission Beacons & Proximity Check
      let closest: NearbyTarget = null;
      let closestDist = 6.8;

      for (let i = 0; i < world.nodeHandles.length; i++) {
        const h = world.nodeHandles[i];
        const done = completedSetRef.current.has(h.node.id);
        h.beacon.rotation.y += delta * 1.8;
        h.beacon.position.y = 4.2 + Math.sin(elapsed * 2.4 + i) * 0.25;
        h.ring.rotation.z += delta * 1.1;

        const mat = h.beacon.material as THREE.MeshStandardMaterial;
        mat.color.copy(done ? _emeraldColor : _cyanColor);
        mat.emissive.copy(done ? _emeraldColor : _cyanColor);

        const d = playerPos.distanceTo(h.worldPos);
        if (d < closestDist) {
          closestDist = d;
          closest = { kind: 'mission', node: h.node, distance: d };
        }
      }

      // Treasure Chest & Protective Shield Animation
      world.chestShield.rotation.y += delta * 0.9;
      world.chestShield.rotation.x += delta * 0.45;
      world.chestShield.visible = !unlockedRef.current;
      world.chestLight.intensity = unlockedRef.current ? 22 + Math.sin(elapsed * 4) * 5 : 8;

      const targetLid = openedRef.current ? -Math.PI * 0.58 : 0;
      lidAngle = THREE.MathUtils.damp(lidAngle, targetLid, 5, delta);
      world.chestLidPivot.rotation.x = lidAngle;

      const treasureDist = playerPos.distanceTo(world.treasureGroup.position);
      if (treasureDist < 7.5 && treasureDist < closestDist) {
        closest = { kind: 'treasure', distance: treasureDist };
      }

      const nearbyKey = closest
        ? closest.kind === 'mission'
          ? `m:${closest.node.id}`
          : 't:chest'
        : 'none';
      if (nearbyKey !== lastNearbyKey) {
        lastNearbyKey = nearbyKey;
        lastNearby = closest;
        callbacksRef.current.onNearbyChange(closest);
      } else {
        lastNearby = closest;
      }

      // Throttled telemetry update (~10Hz) for map coordinates & depth indicator
      telemetryTimer += delta;
      if (telemetryTimer > 0.1) {
        telemetryTimer = 0;
        callbacksRef.current.onTelemetry({
          x: playerPos.x,
          y: playerPos.y,
          z: playerPos.z,
          isUnderwater,
          speed: horizSpeed,
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full touch-none-canvas" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-200 p-6 text-center z-30">
          <div className="max-w-md space-y-2">
            <h2 className="font-display text-xl font-semibold">Koneksi Grafis 3D Terhenti Sementara</h2>
            <p className="text-sm text-slate-300">
              Sedang memulihkan konteks WebGL. Muat ulang halaman apabila tampilan tidak kembali dalam beberapa detik.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
