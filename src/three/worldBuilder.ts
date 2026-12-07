import * as THREE from 'three';
import { MISSION_NODES, MissionNodeData, TREASURE_LOCATION } from '../data/curriculumMissions';
import {
  createCausticWaterTexture,
  createSolarPanelTexture,
  createTerrainDetailTexture,
  createWoodPlankTexture,
} from './proceduralTextures';

export const WATER_LEVEL = 0;

/**
 * Deterministic Nusantara Archipelago & Seabed heightmap.
 * Covers play area [-90, 90] and extends smoothly out to 210 for horizon continuity.
 */
export function terrainHeightAt(x: number, z: number): number {
  // Base rolling seabed
  let h =
    -6.5 +
    Math.sin(x * 0.045) * Math.cos(z * 0.045) * 1.4 +
    Math.sin(x * 0.11 + z * 0.08) * 0.45;

  // 1. Mount Bromo Volcano & Western Highlands ("Sabang" ridge) at (-46, -42)
  const dxBromo = x + 46;
  const dzBromo = z + 42;
  const distBromo = Math.sqrt(dxBromo * dxBromo + dzBromo * dzBromo);
  if (distBromo < 34) {
    const cone = Math.max(0, 1 - distBromo / 34);
    let bromoH = 26 * Math.pow(cone, 1.45);
    // Caldera depression at peak
    if (distBromo < 5.5) {
      bromoH -= (5.5 - distBromo) * 1.35;
    }
    h = Math.max(h, -2 + bromoH);
  }

  // Distant Sabang & Merauke horizon mountain silhouettes
  const dxSabang = x + 98;
  const dzSabang = z + 68;
  const distSabang = Math.sqrt(dxSabang * dxSabang + dzSabang * dzSabang);
  if (distSabang < 48) {
    h = Math.max(h, -3 + 22 * Math.pow(1 - distSabang / 48, 1.4));
  }

  const dxMerauke = x - 102;
  const dzMerauke = z - 45;
  const distMerauke = Math.sqrt(dxMerauke * dxMerauke + dzMerauke * dzMerauke);
  if (distMerauke < 52) {
    h = Math.max(h, -3 + 20 * Math.pow(1 - distMerauke / 52, 1.5));
  }

  // 2. Sungai & Desa Island centered around (-18, -15)
  const dxSungai = (x + 19) / 22;
  const dzSungai = (z + 15) / 22;
  const dSungai = Math.sqrt(dxSungai * dxSungai + dzSungai * dzSungai);
  if (dSungai < 1.15) {
    const island = Math.cos(Math.min(1, dSungai / 1.15) * (Math.PI / 2));
    h = Math.max(h, -1.5 + 4.8 * Math.pow(island, 0.85));
  }

  // Carve winding river channel from (-28, -26) down to (-8, 5)
  const riverT = THREE.MathUtils.clamp((z + 26) / 31, 0, 1);
  const riverCenterX = -26 + riverT * 18 + Math.sin(riverT * Math.PI * 1.5) * 2.5;
  const distRiver = Math.abs(x - riverCenterX);
  if (z > -28 && z < 8 && distRiver < 4.5) {
    const carve = Math.cos((distRiver / 4.5) * (Math.PI / 2));
    h -= carve * 3.1;
  }

  // 3. Semenanjung Energi (PLTB Sidrap & PLTSa) centered around (33, -17)
  const dxEnergi = (x - 33) / 24;
  const dzEnergi = (z + 17) / 22;
  const dEnergi = Math.sqrt(dxEnergi * dxEnergi + dzEnergi * dzEnergi);
  if (dEnergi < 1.15) {
    const hill = Math.cos(Math.min(1, dEnergi / 1.15) * (Math.PI / 2));
    h = Math.max(h, -1.5 + 6.2 * Math.pow(hill, 0.9));
  }

  // 4. Pulau Desa B2SA & Mangrove centered around (-29, 22)
  const dxPangan = (x + 29) / 19;
  const dzPangan = (z - 22) / 17;
  const dPangan = Math.sqrt(dxPangan * dxPangan + dzPangan * dzPangan);
  if (dPangan < 1.15) {
    const hill = Math.cos(Math.min(1, dPangan / 1.15) * (Math.PI / 2));
    h = Math.max(h, -1.2 + 4.4 * Math.pow(hill, 0.8));
  }

  // Shallow mangrove tidal shelf near (-18, 16)
  const dxMangrove = x + 18;
  const dzMangrove = z - 16;
  const dMangrove = Math.sqrt(dxMangrove * dxMangrove + dzMangrove * dzMangrove);
  if (dMangrove < 8) {
    const shelf = 1 - dMangrove / 8;
    h = THREE.MathUtils.lerp(h, -0.35, shelf * 0.8);
  }

  // 5. Coral Lagoon & Seagrass plateau around (4, 28)
  const dxLagoon = (x - 4) / 24;
  const dzLagoon = (z - 28) / 18;
  const dLagoon = Math.sqrt(dxLagoon * dxLagoon + dzLagoon * dzLagoon);
  if (dLagoon < 1.0) {
    const flat = 1 - dLagoon;
    h = THREE.MathUtils.lerp(h, -6.0 + Math.sin(x * 0.2) * 0.35, flat * 0.75);
  }

  // 6. Deep Ocean & Underwater Cave Basin around (0, 62)
  const dxDeep = (x - 0) / 26;
  const dzDeep = (z - 62) / 22;
  const dDeep = Math.sqrt(dxDeep * dxDeep + dzDeep * dzDeep);
  if (dDeep < 1.1) {
    const basin = Math.cos(Math.min(1, dDeep / 1.1) * (Math.PI / 2));
    h -= basin * 9.5;
  }

  // Natural underwater canyon reef rim behind the shipwreck (z > 76)
  if (z > 75) {
    const ridge = Math.min(1, (z - 75) / 24);
    h += ridge * 9.5 + Math.sin(x * 0.14) * 2.2;
  }

  return h;
}

export interface ExplorerRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  visorMesh: THREE.Mesh;
}

export function createExplorerCharacter(): ExplorerRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.95;
  group.add(bodyPivot);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.55,
    metalness: 0.1,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.35,
    metalness: 0.25,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd99b72,
    roughness: 0.65,
    metalness: 0.02,
  });
  const tankMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.8,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.45,
    metalness: 0.15,
  });

  // 1. Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.34), suitMat);
  torso.position.y = 0.15;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // 2. Eco-emblem chest plate
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.37), trimMat);
  chestPlate.position.set(0, 0.24, 0);
  bodyPivot.add(chestPlate);

  // 3. Dual Oxygen / Clean-Energy Tanks on back
  const tankGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.52, 12);
  const tankL = new THREE.Mesh(tankGeo, tankMat);
  tankL.position.set(-0.12, 0.2, -0.24);
  tankL.castShadow = true;
  bodyPivot.add(tankL);

  const tankR = new THREE.Mesh(tankGeo, tankMat);
  tankR.position.set(0.12, 0.2, -0.24);
  tankR.castShadow = true;
  bodyPivot.add(tankR);

  // Valve bar
  const valveBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.07, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.85 })
  );
  valveBar.position.set(0, 0.48, -0.24);
  bodyPivot.add(valveBar);

  // 4. Head + Diving Helmet Frame + Visor
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), skinMat);
  head.position.set(0, 0.72, 0);
  head.castShadow = true;
  bodyPivot.add(head);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    trimMat
  );
  cap.position.set(0, 0.74, 0);
  bodyPivot.add(cap);

  const visorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.16), visorMat);
  visorMesh.position.set(0, 0.72, 0.19);
  bodyPivot.add(visorMesh);

  // 5. Left & Right Articulated Arms
  const armGeo = new THREE.BoxGeometry(0.16, 0.54, 0.16);
  armGeo.translate(0, -0.22, 0);

  const armL = new THREE.Group();
  armL.position.set(-0.38, 0.42, 0);
  const armLMesh = new THREE.Mesh(armGeo, suitMat);
  armLMesh.castShadow = true;
  const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), trimMat);
  gloveL.position.y = -0.5;
  armL.add(armLMesh, gloveL);
  bodyPivot.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.38, 0.42, 0);
  const armRMesh = new THREE.Mesh(armGeo, suitMat);
  armRMesh.castShadow = true;
  const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), trimMat);
  gloveR.position.y = -0.5;
  armR.add(armRMesh, gloveR);
  bodyPivot.add(armR);

  // 6. Left & Right Articulated Legs + Amphibious Fins
  const legGeo = new THREE.BoxGeometry(0.2, 0.56, 0.22);
  legGeo.translate(0, -0.28, 0);

  const legL = new THREE.Group();
  legL.position.set(-0.15, -0.22, 0);
  const legLMesh = new THREE.Mesh(legGeo, suitMat);
  legLMesh.castShadow = true;
  const finL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.42), finMat);
  finL.position.set(0, -0.58, 0.1);
  legL.add(legLMesh, finL);
  bodyPivot.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.15, -0.22, 0);
  const legRMesh = new THREE.Mesh(legGeo, suitMat);
  legRMesh.castShadow = true;
  const finR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.42), finMat);
  finR.position.set(0, -0.58, 0.1);
  legR.add(legRMesh, finR);
  bodyPivot.add(legR);

  return { group, bodyPivot, armL, armR, legL, legR, visorMesh };
}

export interface NodeVisualHandle {
  node: MissionNodeData;
  root: THREE.Group;
  beacon: THREE.Mesh;
  ring: THREE.Mesh;
  collider: THREE.Mesh;
  worldPos: THREE.Vector3;
}

export interface WorldHandles {
  explorer: ExplorerRig;
  waterMesh: THREE.Mesh;
  windTurbineRotors: THREE.Group[];
  fishInstances: THREE.InstancedMesh;
  fishData: { cx: number; cz: number; cy: number; radius: number; speed: number; phase: number }[];
  seagrassMesh: THREE.InstancedMesh;
  bubblePoints: THREE.Points;
  emberPoints: THREE.Points;
  bromoLight: THREE.PointLight;
  nodeHandles: NodeVisualHandle[];
  treasureGroup: THREE.Group;
  treasureCollider: THREE.Mesh;
  chestLidPivot: THREE.Group;
  chestShield: THREE.Mesh;
  chestLight: THREE.PointLight;
  raycastTargets: THREE.Object3D[];
}

export function buildNusantaraWorld(
  scene: THREE.Scene,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): WorldHandles {
  const terrainDetailTex = createTerrainDetailTexture(maxAnisotropy);
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  const woodTex = createWoodPlankTexture(maxAnisotropy);
  const waterCausticTex = createCausticWaterTexture(maxAnisotropy);

  // ==================== 1. CONTINUOUS TERRAIN MESH ====================
  const segs = 136;
  const worldSpan = 360;
  const terrainGeo = new THREE.PlaneGeometry(worldSpan, worldSpan, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cDeep = new THREE.Color(0x0a2540);
  const cSand = new THREE.Color(0xd6c394);
  const cGrass = new THREE.Color(0x2d7a47);
  const cForest = new THREE.Color(0x1f5c35);
  const cRock = new THREE.Color(0x6b5c4d);
  const cAsh = new THREE.Color(0x473e38);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = terrainHeightAt(vx, vz);
    posAttr.setY(i, vy);

    if (vy < -10.5) {
      tmpColor.copy(cDeep);
    } else if (vy < -0.6) {
      const t = THREE.MathUtils.clamp((vy + 10.5) / 9.9, 0, 1);
      tmpColor.copy(cDeep).lerp(cSand, t);
    } else if (vy < 0.75) {
      tmpColor.copy(cSand);
    } else if (vy < 5.2) {
      const t = (vy - 0.75) / 4.45;
      tmpColor.copy(cGrass).lerp(cForest, t * 0.7);
    } else if (vy < 11.5) {
      const t = (vy - 5.2) / 6.3;
      tmpColor.copy(cForest).lerp(cRock, t);
    } else {
      const t = THREE.MathUtils.clamp((vy - 11.5) / 7, 0, 1);
      tmpColor.copy(cRock).lerp(cAsh, t);
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: terrainDetailTex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // ==================== 2. OCEAN SURFACE WITH WAVE DISPLACEMENT ====================
  const waterGeo = new THREE.PlaneGeometry(360, 360, 88, 88);
  waterGeo.rotateX(-Math.PI / 2);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    map: waterCausticTex,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: isSoftwareGl ? 0 : 0.85,
    clearcoatRoughness: 0.12,
  });

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.renderOrder = 2;
  scene.add(waterMesh);

  // ==================== 3. MOUNT BROMO CRATER FLARE & EMBERS ====================
  const bromoX = -46;
  const bromoZ = -42;
  const bromoY = terrainHeightAt(bromoX, bromoZ);

  const magmaDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 24),
    new THREE.MeshBasicMaterial({ color: 0xff5a1f, side: THREE.DoubleSide })
  );
  magmaDisc.rotation.x = -Math.PI / 2;
  magmaDisc.position.set(bromoX, bromoY + 0.5, bromoZ);
  scene.add(magmaDisc);

  const bromoLight = new THREE.PointLight(0xff6b2b, 28, 45, 1.5);
  bromoLight.position.set(bromoX, bromoY + 4.5, bromoZ);
  scene.add(bromoLight);

  const emberCount = 120;
  const emberPositions = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPositions[i * 3] = bromoX + (Math.random() - 0.5) * 6;
    emberPositions[i * 3 + 1] = bromoY + Math.random() * 14;
    emberPositions[i * 3 + 2] = bromoZ + (Math.random() - 0.5) * 6;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
  const emberPoints = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: 0xfb923c, size: 0.65, transparent: true, opacity: 0.85 })
  );
  scene.add(emberPoints);

  // ==================== 4. INSTANCED CORALS, SEAGRASS, MANGROVES & ROCKS ====================
  // 4A. Branching Corals in Coral Lagoon
  const coralGeo = new THREE.ConeGeometry(0.55, 1.8, 6);
  coralGeo.translate(0, 0.9, 0);
  const coralMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 });
  const coralCount = 90;
  const coralMesh = new THREE.InstancedMesh(coralGeo, coralMat, coralCount);
  const dummy = new THREE.Object3D();
  const coralPalette = [0xf43f5e, 0xfb923c, 0xa855f7, 0xec4899, 0x2dd4bf, 0xfacc15];

  for (let i = 0; i < coralCount; i++) {
    const cx = -14 + Math.random() * 38;
    const cz = 14 + Math.random() * 28;
    const cy = terrainHeightAt(cx, cz);
    dummy.position.set(cx, cy - 0.1, cz);
    dummy.rotation.set((Math.random() - 0.5) * 0.35, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.35);
    const s = 0.65 + Math.random() * 1.1;
    dummy.scale.set(s, s * (0.8 + Math.random() * 0.7), s);
    dummy.updateMatrix();
    coralMesh.setMatrixAt(i, dummy.matrix);
    coralMesh.setColorAt(i, tmpColor.setHex(coralPalette[i % coralPalette.length]));
  }
  coralMesh.instanceMatrix.needsUpdate = true;
  if (coralMesh.instanceColor) coralMesh.instanceColor.needsUpdate = true;
  coralMesh.computeBoundingSphere();
  scene.add(coralMesh);

  // 4B. Seagrass Blades (Padang Lamun)
  const bladeGeo = new THREE.BoxGeometry(0.14, 1.9, 0.04);
  bladeGeo.translate(0, 0.95, 0);
  const seagrassMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68 });
  const seagrassCount = 180;
  const seagrassMesh = new THREE.InstancedMesh(bladeGeo, seagrassMat, seagrassCount);

  for (let i = 0; i < seagrassCount; i++) {
    const sx = -18 + Math.random() * 32;
    const sz = 20 + Math.random() * 22;
    const sy = terrainHeightAt(sx, sz);
    dummy.position.set(sx, sy - 0.05, sz);
    dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI, (Math.random() - 0.5) * 0.25);
    const s = 0.75 + Math.random() * 0.75;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    seagrassMesh.setMatrixAt(i, dummy.matrix);
    seagrassMesh.setColorAt(i, tmpColor.setHSL(0.36 + Math.random() * 0.06, 0.65, 0.32 + Math.random() * 0.15));
  }
  seagrassMesh.instanceMatrix.needsUpdate = true;
  if (seagrassMesh.instanceColor) seagrassMesh.instanceColor.needsUpdate = true;
  seagrassMesh.frustumCulled = false;
  scene.add(seagrassMesh);

  // 4C. Composite Mangrove Trees along tidal shore near (-18, 16)
  const mangroveTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const mangroveLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 1.4 - 0.5;
    const mx = -20 + Math.cos(angle) * (6.5 + (i % 3) * 1.8);
    const mz = 14 + Math.sin(angle) * (5.5 + (i % 2) * 2.1);
    const my = terrainHeightAt(mx, mz);

    const tree = new THREE.Group();
    tree.position.set(mx, my, mz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.5, 7), mangroveTrunkMat);
    trunk.position.y = 1.6;
    trunk.castShadow = true;
    tree.add(trunk);

    // Prop roots
    for (let r = 0; r < 4; r++) {
      const ra = (r / 4) * Math.PI * 2;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 5), mangroveTrunkMat);
      root.position.set(Math.cos(ra) * 0.36, 0.55, Math.sin(ra) * 0.36);
      root.rotation.z = Math.cos(ra) * 0.45;
      root.rotation.x = -Math.sin(ra) * 0.45;
      tree.add(root);
    }

    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), mangroveLeafMat);
    crown.position.y = 3.2;
    crown.scale.set(1.2, 0.78, 1.2);
    crown.castShadow = true;
    tree.add(crown);
    scene.add(tree);
  }

  // 4D. Schooling Tropical Fish (InstancedMesh)
  const fishGeo = new THREE.ConeGeometry(0.24, 0.85, 6);
  fishGeo.rotateX(Math.PI / 2);
  const fishMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.2 });
  const fishCount = 36;
  const fishInstances = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
  fishInstances.frustumCulled = false;

  const fishData: WorldHandles['fishData'] = [];
  const fishPalette = [0xf59e0b, 0x38bdf8, 0xfbbf24, 0xf472b6, 0x22d3ee];
  for (let i = 0; i < fishCount; i++) {
    const cx = -6 + (i % 3) * 10;
    const cz = 22 + Math.floor(i / 12) * 11;
    fishData.push({
      cx,
      cz,
      cy: -2.2 - (i % 5) * 0.9,
      radius: 3.5 + (i % 4) * 1.8,
      speed: 0.45 + (i % 5) * 0.12,
      phase: (i / fishCount) * Math.PI * 2,
    });
    fishInstances.setColorAt(i, tmpColor.setHex(fishPalette[i % fishPalette.length]));
  }
  if (fishInstances.instanceColor) fishInstances.instanceColor.needsUpdate = true;
  scene.add(fishInstances);

  // 4E. Underwater Rising Bubbles
  const bubbleCount = 160;
  const bubblePos = new Float32Array(bubbleCount * 3);
  for (let i = 0; i < bubbleCount; i++) {
    bubblePos[i * 3] = (Math.random() - 0.5) * 60;
    bubblePos[i * 3 + 1] = -15 + Math.random() * 14.5;
    bubblePos[i * 3 + 2] = 10 + Math.random() * 62;
  }
  const bubbleGeo = new THREE.BufferGeometry();
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
  const bubblePoints = new THREE.Points(
    bubbleGeo,
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.28, transparent: true, opacity: 0.65 })
  );
  scene.add(bubblePoints);

  // ==================== 5. UNDERWATER CAVE, SHIPWRECK & TREASURE CHEST ====================
  const treasureX = TREASURE_LOCATION.position[0];
  const treasureZ = TREASURE_LOCATION.position[2];
  const caveFloorY = terrainHeightAt(treasureX, treasureZ);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.08 });
  const caveArch = new THREE.Group();
  caveArch.position.set(treasureX, caveFloorY, treasureZ);

  // Sculpted Underwater Cave Ribs
  for (let i = 0; i < 7; i++) {
    const angle = (i / 6) * Math.PI;
    const archPillar = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 1), rockMat);
    archPillar.position.set(Math.cos(angle) * 8.5, Math.sin(angle) * 6.8 + 1.2, -3.5);
    archPillar.scale.set(1.2, 1.5, 1.9);
    caveArch.add(archPillar);
  }

  // Sunken Nusantara Wooden Shipwreck Hull alongside the cave
  const shipMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85, metalness: 0.05 });
  const shipGroup = new THREE.Group();
  shipGroup.position.set(-7.5, 1.2, -2);
  shipGroup.rotation.set(0.12, 0.48, -0.22);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 11.5), shipMat);
  shipGroup.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.2, 4), shipMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.2, 7.2);
  shipGroup.add(bow);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9.5, 8), shipMat);
  mast.position.set(0, 4.8, 0.5);
  mast.rotation.z = 0.16;
  shipGroup.add(mast);
  const yardarm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.2, 8), shipMat);
  yardarm.rotation.z = Math.PI / 2;
  yardarm.position.set(0.4, 7.2, 0.5);
  shipGroup.add(yardarm);
  caveArch.add(shipGroup);
  scene.add(caveArch);

  // Treasure Chest Composite Group (6 parts + protective shield)
  const treasureGroup = new THREE.Group();
  treasureGroup.position.set(treasureX, caveFloorY + 0.1, treasureZ);

  const chestPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.7, 0.45, 12),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.3 })
  );
  chestPedestal.position.y = 0.22;
  treasureGroup.add(chestPedestal);

  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.45), shipMat);
  chestBody.position.y = 0.95;
  treasureGroup.add(chestBody);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.88 });
  const chestBandL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.14, 1.5), goldMat);
  chestBandL.position.set(-0.68, 0.95, 0);
  const chestBandR = chestBandL.clone();
  chestBandR.position.x = 0.68;
  treasureGroup.add(chestBandL, chestBandR);

  const chestLidPivot = new THREE.Group();
  chestLidPivot.position.set(0, 1.5, -0.72);
  const chestLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 2.22, 12, 1, false, 0, Math.PI),
    shipMat
  );
  chestLid.rotation.z = Math.PI / 2;
  chestLid.position.set(0, 0, 0.72);
  chestLidPivot.add(chestLid);
  const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 1.48), goldMat);
  lidTrim.position.set(0, 0.04, 0.72);
  chestLidPivot.add(lidTrim);
  treasureGroup.add(chestLidPivot);

  const chestShield = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.65, 1),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    })
  );
  chestShield.position.y = 1.65;
  treasureGroup.add(chestShield);

  const chestLight = new THREE.PointLight(0xfbbf24, 12, 22, 1.4);
  chestLight.position.set(0, 2.4, 0);
  treasureGroup.add(chestLight);

  const treasureCollider = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 4.2, 4.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  treasureCollider.position.y = 1.8;
  treasureCollider.layers.set(1);
  treasureCollider.userData = { kind: 'treasure' };
  treasureGroup.add(treasureCollider);
  scene.add(treasureGroup);

  // ==================== 6. INTERACTIVE 12 MISSION LANDMARKS ====================
  const windTurbineRotors: THREE.Group[] = [];
  const nodeHandles: NodeVisualHandle[] = [];
  const raycastTargets: THREE.Object3D[] = [treasureCollider];

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.75 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65, metalness: 0.05 });

  MISSION_NODES.forEach((node) => {
    const [nx, yOff, nz] = node.position;
    const groundY = terrainHeightAt(nx, nz);
    const root = new THREE.Group();
    root.position.set(nx, groundY + yOff, nz);

    // Base plinth for grounding
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 2.0, 0.3, 12),
      darkMetalMat
    );
    plinth.position.y = 0.15;
    plinth.receiveShadow = true;
    root.add(plinth);

    // Build domain-specific 3-8 part procedural landmark
    if (node.landmarkType === 'well') {
      const stoneWall = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.15, 1.1, 14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
      );
      stoneWall.position.y = 0.7;
      const waterInner = new THREE.Mesh(
        new THREE.CircleGeometry(0.88, 14),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15 })
      );
      waterInner.rotation.x = -Math.PI / 2;
      waterInner.position.y = 1.26;
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 8), shipMat);
      postL.position.set(-0.95, 1.7, 0);
      const postR = postL.clone();
      postR.position.x = 0.95;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.0, 4), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
      roof.position.y = 3.1;
      roof.rotation.y = Math.PI / 4;
      root.add(stoneWall, waterInner, postL, postR, roof);
    } else if (node.landmarkType === 'textile_pipe') {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 12), darkMetalMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(-0.4, 1.1, 0);
      const dyePool = new THREE.Mesh(
        new THREE.CircleGeometry(1.5, 16),
        new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.25 })
      );
      dyePool.rotation.x = -Math.PI / 2;
      dyePool.position.set(1.1, 0.32, 0);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.0), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.8 }));
      crate.position.set(-1.1, 0.85, 0.9);
      root.add(pipe, dyePool, crate);
    } else if (node.landmarkType === 'plastic_buoy') {
      const buoyBody = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 1.5, 12), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }));
      buoyBody.position.y = 1.0;
      const netRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 8, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6 }));
      netRing.rotation.x = Math.PI / 2;
      netRing.position.y = 0.55;
      for (let p = 0; p < 5; p++) {
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), new THREE.MeshStandardMaterial({ color: p % 2 === 0 ? 0xfacc15 : 0xf43f5e }));
        straw.position.set(Math.cos(p * 1.2) * 0.9, 0.45, Math.sin(p * 1.2) * 0.9);
        straw.rotation.z = 0.7;
        root.add(straw);
      }
      root.add(buoyBody, netRing);
    } else if (node.landmarkType === 'coral_station') {
      // Lab table with 2 glass greenhouse jars (Aktivitas 6.5!)
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.4), darkMetalMat);
      table.position.y = 1.0;
      const jarMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, roughness: 0.1 });
      const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 14), jarMat);
      jar1.position.set(-0.65, 1.65, 0);
      const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 14), jarMat);
      jar2.position.set(0.65, 1.65, 0);
      const plasticCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
      plasticCap.position.set(0.65, 2.22, 0);
      root.add(table, jar1, jar2, plasticCap);
    } else if (node.landmarkType === 'digital_tower') {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.45, 3.6, 8), metalMat);
      mast.position.y = 1.9;
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.6, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.3 }));
      dish.position.set(0, 3.4, 0.35);
      dish.rotation.x = Math.PI / 3;
      const serverBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.9), darkMetalMat);
      serverBox.position.y = 0.8;
      root.add(mast, dish, serverBox);
    } else if (node.landmarkType === 'seagrass_lab') {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.1, 8, 20), metalMat);
      frame.rotation.x = Math.PI / 2;
      frame.position.y = 0.6;
      for (let s = 0; s < 6; s++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.05), greenMat);
        blade.position.set((s - 2.5) * 0.35, 1.0, Math.sin(s) * 0.3);
        root.add(blade);
      }
      root.add(frame);
    } else if (node.landmarkType === 'wind_solar') {
      // PLTB Wind Turbine + Solar Panel
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 5.2, 12), metalMat);
      tower.position.set(-0.6, 2.8, 0);
      tower.castShadow = true;
      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.9), metalMat);
      nacelle.position.set(-0.6, 5.4, 0.15);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(-0.6, 5.4, 0.65);
      for (let b = 0; b < 3; b++) {
        const bladePivot = new THREE.Group();
        bladePivot.rotation.z = (b / 3) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.06), metalMat);
        blade.position.y = 1.2;
        bladePivot.add(blade);
        rotorGroup.add(bladePivot);
      }
      windTurbineRotors.push(rotorGroup);

      const solarStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.1, 8), darkMetalMat);
      solarStand.position.set(1.2, 0.75, 0.4);
      const solarBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.1, 1.3),
        new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.25, metalness: 0.35 })
      );
      solarBoard.position.set(1.2, 1.35, 0.4);
      solarBoard.rotation.x = 0.45;
      root.add(tower, nacelle, rotorGroup, solarStand, solarBoard);
    } else if (node.landmarkType === 'biogas_reactor') {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
      tank.position.y = 1.0;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 }));
      dome.position.y = 1.75;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), darkMetalMat);
      pipe.rotation.z = Math.PI / 3;
      pipe.position.set(-1.3, 1.2, 0);
      root.add(tank, dome, pipe);
    } else if (node.landmarkType === 'wte_plant') {
      const boiler = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.8, 1.6), darkMetalMat);
      boiler.position.y = 1.1;
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 3.2, 12), metalMat);
      stack.position.set(0.6, 2.8, -0.3);
      const turbineDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 12), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.3 }));
      turbineDrum.rotation.z = Math.PI / 2;
      turbineDrum.position.set(-0.5, 2.2, 0.3);
      root.add(boiler, stack, turbineDrum);
    } else if (node.landmarkType === 'hydroponic_b2sa') {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 1.2), metalMat);
      rack.position.y = 1.0;
      for (let row = 0; row < 3; row++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.5, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.7 + row * 0.5, 0.65);
        root.add(pipe);
        for (let p = -2; p <= 2; p++) {
          const veg = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), greenMat);
          veg.position.set(p * 0.45, 0.88 + row * 0.5, 0.65);
          root.add(veg);
        }
      }
      root.add(rack);
    } else if (node.landmarkType === 'composter_scale') {
      const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 1.5), metalMat);
      scaleBase.position.y = 0.4;
      const bin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.0), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 }));
      bin.position.set(0, 1.1, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8), darkMetalMat);
      pole.position.set(0.85, 1.2, -0.5);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.12), new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x14b8a6, emissiveIntensity: 0.4 }));
      screen.position.set(0.85, 2.1, -0.45);
      root.add(scaleBase, bin, pole, screen);
    } else if (node.landmarkType === 'mangrove_nursery') {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.2), shipMat);
      deck.position.y = 0.85;
      for (let i = -1; i <= 1; i++) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
        pot.position.set(i * 0.75, 1.12, 0);
        const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 7), greenMat);
        sprout.position.set(i * 0.75, 1.55, 0);
        root.add(pot, sprout);
      }
      root.add(deck);
    }

    // Floating holographic beacon & halo ring above every interactive landmark
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.18,
        metalness: 0.35,
      })
    );
    beacon.position.y = 4.2;
    root.add(beacon);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.6,
        roughness: 0.25,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 4.2;
    root.add(ring);

    // Invisible simplified collider on Layer 1 for crisp click/tap raycasting
    const collider = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 5.2, 3.8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    collider.position.y = 2.5;
    collider.layers.set(1);
    collider.userData = { kind: 'mission', nodeId: node.id };
    root.add(collider);

    raycastTargets.push(collider);
    scene.add(root);

    nodeHandles.push({
      node,
      root,
      beacon,
      ring,
      collider,
      worldPos: new THREE.Vector3(nx, groundY + yOff, nz),
    });
  });

  // Add extra decorative PLTB Wind Turbines along the Sidrap Energy Coastline (aesthetic context tied to mission 3)
  [
    [40, -28],
    [28, -12],
  ].forEach(([tx, tz]) => {
    const ty = terrainHeightAt(tx, tz);
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, ty, tz);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 5.6, 10), metalMat);
    tower.position.y = 2.8;
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.8), metalMat);
    nacelle.position.set(0, 5.6, 0.15);
    const rotor = new THREE.Group();
    rotor.position.set(0, 5.6, 0.6);
    for (let b = 0; b < 3; b++) {
      const bp = new THREE.Group();
      bp.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.05), metalMat);
      blade.position.y = 1.15;
      bp.add(blade);
      rotor.add(bp);
    }
    windTurbineRotors.push(rotor);
    tGroup.add(tower, nacelle, rotor);
    scene.add(tGroup);
  });

  // ==================== 7. EXPLORER CHARACTER ====================
  const explorer = createExplorerCharacter();
  const startX = -18;
  const startZ = -14;
  explorer.group.position.set(startX, terrainHeightAt(startX, startZ), startZ);
  scene.add(explorer.group);

  return {
    explorer,
    waterMesh,
    windTurbineRotors,
    fishInstances,
    fishData,
    seagrassMesh,
    bubblePoints,
    emberPoints,
    bromoLight,
    nodeHandles,
    treasureGroup,
    treasureCollider,
    chestLidPivot,
    chestShield,
    chestLight,
    raycastTargets,
  };
}
