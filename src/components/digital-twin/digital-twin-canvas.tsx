"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const GRID = 60;
const CELL = 0.18;

function buildTerrain(): Float32Array {
  const heights = new Float32Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const nx = x / GRID - 0.5;
      const ny = y / GRID - 0.5;
      const ridge = Math.pow(Math.abs(nx + ny * 0.6), 0.9) * 2.2;
      const edge = Math.sin(nx * Math.PI) * Math.sin(ny * Math.PI) * 0.5;
      const noise =
        Math.sin(nx * 12.3) * Math.cos(ny * 9.7) * 0.12 +
        Math.sin(nx * 23.1 + ny * 17.4) * 0.07;
      heights[y * GRID + x] = Math.max(0, ridge + edge + noise);
    }
  }
  return heights;
}

function buildTerrainGeometry(heights: Float32Array): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const offsetX = -(GRID * CELL) / 2;
  const offsetZ = -(GRID * CELL) / 2;

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const h = heights[y * GRID + x];
      positions.push(offsetX + x * CELL, h * 1.4, offsetZ + y * CELL);
      const c = h / 2.5;
      if (h < 0.08) {
        colors.push(0.12, 0.32, 0.52); // Deep riverbed channel
      } else if (h < 0.35) {
        colors.push(0.24 + c * 0.1, 0.52 - c * 0.1, 0.22 - c * 0.05); // Low-lying floodplains
      } else if (h < 0.9) {
        colors.push(0.44 + c * 0.2, 0.44 - c * 0.1, 0.28 + c * 0.05); // Elevated ridges
      } else {
        colors.push(0.62 + c * 0.05, 0.62, 0.62); // High peaks
      }
    }
  }

  for (let y = 0; y < GRID - 1; y++) {
    for (let x = 0; x < GRID - 1; x++) {
      const a = y * GRID + x;
      const b = y * GRID + x + 1;
      const c = (y + 1) * GRID + x;
      const d = (y + 1) * GRID + x + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export interface DigitalTwinCanvasProps {
  floodLevel: number;
  showResources: boolean;
  showPopulation: boolean;
  showInfrastructure?: boolean;
  showRain?: boolean;
  showEmbankments?: boolean;
}

export function DigitalTwinCanvas({
  floodLevel,
  showResources,
  showPopulation,
  showInfrastructure = true,
  showRain = true,
  showEmbankments = true,
}: DigitalTwinCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const floodRef = useRef(floodLevel);
  const showResourcesRef = useRef(showResources);
  const showPopulationRef = useRef(showPopulation);
  const showInfrastructureRef = useRef(showInfrastructure);
  const showRainRef = useRef(showRain);
  const showEmbankmentsRef = useRef(showEmbankments);

  // Synchronize state refs
  useEffect(() => { floodRef.current = floodLevel; }, [floodLevel]);
  useEffect(() => { showResourcesRef.current = showResources; }, [showResources]);
  useEffect(() => { showPopulationRef.current = showPopulation; }, [showPopulation]);
  useEffect(() => { showInfrastructureRef.current = showInfrastructure; }, [showInfrastructure]);
  useEffect(() => { showRainRef.current = showRain; }, [showRain]);
  useEffect(() => { showEmbankmentsRef.current = showEmbankments; }, [showEmbankments]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId: number;
    let disposed = false;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a101d);
    scene.fog = new THREE.FogExp2(0x0a101d, 0.038);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    let cameraDistance = 11.5;
    let cameraPolar = 0.82;
    let cameraAzimuth = 0.65;
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const updateCameraPosition = () => {
      cameraPolar = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, cameraPolar));
      cameraDistance = Math.max(3.5, Math.min(22, cameraDistance));

      const x = cameraDistance * Math.sin(cameraPolar) * Math.sin(cameraAzimuth);
      const y = cameraDistance * Math.cos(cameraPolar);
      const z = cameraDistance * Math.sin(cameraPolar) * Math.cos(cameraAzimuth);

      camera.position.set(x, y, z);
      camera.lookAt(0, 0.5, 0);
    };
    updateCameraPosition();

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 4. Lighting System
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    sunLight.position.set(12, 18, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 45;
    sunLight.shadow.camera.left = -14;
    sunLight.shadow.camera.right = 14;
    sunLight.shadow.camera.top = 14;
    sunLight.shadow.camera.bottom = -14;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-12, 8, -10);
    scene.add(rimLight);

    // 5. 3D Terrain
    const heights = buildTerrain();
    const terrainGeo = buildTerrainGeometry(heights);
    const terrainMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    scene.add(terrain);

    // 6. Dynamic Flood Water Plane
    const waterGeo = new THREE.PlaneGeometry(GRID * CELL, GRID * CELL, 60, 60);
    const waterMat = new THREE.MeshPhongMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.78,
      shininess: 95,
      specular: new THREE.Color(0xf0f9ff),
      side: THREE.DoubleSide,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.1;
    scene.add(water);

    // 7. 3D River Embankment Dikes & Breach Segment
    const embankmentGroup = new THREE.Group();
    const embankmentMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const breachMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, emissive: 0xd97706, emissiveIntensity: 0.4 });

    for (let i = -18; i <= 18; i += 2) {
      const isBreachPoint = i >= -2 && i <= 2;
      const eGeo = new THREE.BoxGeometry(1.8, isBreachPoint ? 0.25 : 0.45, 0.35);
      const eMesh = new THREE.Mesh(eGeo, isBreachPoint ? breachMat : embankmentMat);
      eMesh.position.set(i * 0.2, 0.22, -1.8);
      eMesh.castShadow = true;
      eMesh.receiveShadow = true;
      embankmentGroup.add(eMesh);
    }
    scene.add(embankmentGroup);

    // 8. 3D Highway Truss Bridge Crossing River
    const bridgeGroup = new THREE.Group();
    const bridgeDeckGeo = new THREE.BoxGeometry(0.5, 0.12, 4.2);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.3 });
    const bridgeDeck = new THREE.Mesh(bridgeDeckGeo, bridgeMat);
    bridgeDeck.position.set(0, 0.75, 0);
    bridgeDeck.castShadow = true;
    bridgeGroup.add(bridgeDeck);

    // Bridge Support Pillars
    [-1.5, 1.5].forEach((zPos) => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      pillar.position.set(0, 0.4, zPos);
      pillar.castShadow = true;
      bridgeGroup.add(pillar);
    });
    scene.add(bridgeGroup);

    // 9. 3D Village Buildings & Hospital Tower
    const buildingGroup = new THREE.Group();
    const buildingMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 }),
    ];

    const buildingPositions = [
      { x: -2.1, z: -1.2, h: 0.7, w: 0.45, name: "Ward #4 Residential" },
      { x: -1.4, z: -0.6, h: 0.9, w: 0.5, name: "Koilwar School Relief Camp" },
      { x: 0.6, z: 1.4, h: 0.6, w: 0.45, name: "Sadar Sector Market" },
      { x: 1.9, z: -0.4, h: 1.3, w: 0.6, name: "AIIMS Regional Trauma Tower" },
      { x: -2.5, z: 1.6, h: 0.5, w: 0.4, name: "Danapur Sub-station" },
      { x: 1.4, z: 2.2, h: 0.8, w: 0.5, name: "Bhojpur Relief Depot" },
    ];

    const buildingMeshes: { mesh: THREE.Mesh; baseY: number; h: number }[] = [];
    buildingPositions.forEach((b, idx) => {
      const bGeo = new THREE.BoxGeometry(b.w, b.h, b.w);
      const bMesh = new THREE.Mesh(bGeo, buildingMaterials[idx % buildingMaterials.length]);
      const baseY = 0.22 + b.h / 2;
      bMesh.position.set(b.x, baseY, b.z);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      buildingGroup.add(bMesh);
      buildingMeshes.push({ mesh: bMesh, baseY, h: b.h });
    });
    scene.add(buildingGroup);

    // 10. 3D Trees & Vegetation
    const treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });

    for (let t = 0; t < 35; t++) {
      const tx = (Math.random() - 0.5) * GRID * CELL * 0.85;
      const tz = (Math.random() - 0.5) * GRID * CELL * 0.85;
      if (Math.abs(tx) > 0.4 || Math.abs(tz) > 0.4) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.22, 6), trunkMat);
        trunk.position.y = 0.11;
        const foliage = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 6), foliageMat);
        foliage.position.y = 0.38;
        tree.add(trunk, foliage);
        tree.position.set(tx, 0.25, tz);
        treeGroup.add(tree);
      }
    }
    scene.add(treeGroup);

    // 11. 3D Resource Markers (NDRF Rescue Boats)
    const resourceMarkers: THREE.Mesh[] = [];
    const resourcePositions = [
      [0.3, 0.05], [-0.8, -0.2], [1.2, 0.4], [-0.2, 0.9], [0.6, -1.1],
    ];
    resourcePositions.forEach(([rx, rz]) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.6, emissive: 0xb91c1c, emissiveIntensity: 0.3 })
      );
      cone.position.set(rx, 0.35, rz);
      cone.castShadow = true;
      scene.add(cone);
      resourceMarkers.push(cone);
    });

    // 12. Animated 3D Helicopter
    const copterGroup = new THREE.Group();
    const copterBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.2, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.8, roughness: 0.2 })
    );
    copterGroup.add(copterBody);

    const rotorGeo = new THREE.BoxGeometry(0.95, 0.02, 0.05);
    const mainRotor = new THREE.Mesh(rotorGeo, new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    mainRotor.position.set(0, 0.14, 0);
    copterGroup.add(mainRotor);
    scene.add(copterGroup);

    // 13. Dynamic 3D Rain Particle System
    const rainCount = 700;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let r = 0; r < rainCount; r++) {
      rainPositions[r * 3] = (Math.random() - 0.5) * GRID * CELL;
      rainPositions[r * 3 + 1] = Math.random() * 6 + 1;
      rainPositions[r * 3 + 2] = (Math.random() - 0.5) * GRID * CELL;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.05,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });
    const rainParticles = new THREE.Points(rainGeo, rainMat);
    scene.add(rainParticles);

    // 14. Population Density Points
    const popPositions: number[] = [];
    for (let i = 0; i < 280; i++) {
      const x = (Math.random() - 0.5) * GRID * CELL * 0.85;
      const z = (Math.random() - 0.5) * GRID * CELL * 0.85;
      popPositions.push(x, 0.14 + Math.random() * 0.05, z);
    }
    const popGeo = new THREE.BufferGeometry();
    popGeo.setAttribute("position", new THREE.Float32BufferAttribute(popPositions, 3));
    const population = new THREE.Points(
      popGeo,
      new THREE.PointsMaterial({
        color: 0xf59e0b,
        size: 0.07,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true,
      })
    );
    scene.add(population);

    // 15. Mouse Drag & Scroll Zoom Controls
    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      cameraAzimuth -= deltaX * 0.007;
      cameraPolar -= deltaY * 0.007;
      updateCameraPosition();

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraDistance += e.deltaY * 0.008;
      updateCameraPosition();
    };

    container.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    container.addEventListener("wheel", onWheel, { passive: false });

    // Touch Controls
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      cameraAzimuth -= deltaX * 0.007;
      cameraPolar -= deltaY * 0.007;
      updateCameraPosition();

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = () => {
      isDragging = false;
    };

    container.addEventListener("touchstart", onTouchStart);
    container.addEventListener("touchmove", onTouchMove);
    container.addEventListener("touchend", onTouchEnd);

    // Resize Handler
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const waterPositions = waterGeo.attributes.position as THREE.BufferAttribute;
    const rainPosAttribute = rainGeo.attributes.position as THREE.BufferAttribute;
    let lastTime = performance.now();
    const startTime = performance.now();

    // 16. Animation Loop
    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      const totalTime = (now - startTime) / 1000;
      lastTime = now;

      // Gentle auto-rotation when user is idle
      if (!isDragging) {
        cameraAzimuth += delta * 0.05;
        updateCameraPosition();
      }

      // Water Plane Elevation & Color Transition
      const targetWaterY = -0.14 + floodRef.current * 1.1;
      water.position.y += (targetWaterY - water.position.y) * 0.08;

      // Deepen water color at high inundation
      if (floodRef.current > 0.6) {
        waterMat.color.setHex(0x0369a1);
      } else {
        waterMat.color.setHex(0x0284c7);
      }

      // Water Ripple Waves
      for (let i = 0; i < waterPositions.count; i++) {
        const x = waterPositions.getX(i);
        const y = waterPositions.getY(i);
        const wave =
          Math.sin(x * 2.5 + totalTime * 1.5) * 0.015 +
          Math.cos(y * 2.2 + totalTime * 1.2) * 0.012;
        waterPositions.setZ(i, wave);
      }
      waterPositions.needsUpdate = true;

      // Rain Particle Fall Animation
      if (showRainRef.current && floodRef.current > 0.15) {
        rainParticles.visible = true;
        for (let r = 0; r < rainCount; r++) {
          let ry = rainPosAttribute.getY(r);
          ry -= delta * 9.5;
          if (ry < 0.2) ry = 6.0;
          rainPosAttribute.setY(r, ry);
        }
        rainPosAttribute.needsUpdate = true;
      } else {
        rainParticles.visible = false;
      }

      // Infrastructure & Embankment Visibility
      embankmentGroup.visible = showEmbankmentsRef.current;
      bridgeGroup.visible = showInfrastructureRef.current;

      // Rescue Boat Floating Animation
      resourceMarkers.forEach((m, i) => {
        m.position.y = water.position.y + 0.2 + Math.sin(totalTime * 2.2 + i) * 0.03;
        m.visible = showResourcesRef.current;
      });

      // Helicopter Patrol Flight Loop
      const copterRadius = 3.4;
      copterGroup.position.x = Math.sin(totalTime * 0.5) * copterRadius;
      copterGroup.position.z = Math.cos(totalTime * 0.5) * copterRadius;
      copterGroup.position.y = 2.5 + Math.sin(totalTime * 1.2) * 0.15;
      copterGroup.rotation.y = totalTime * 0.5 + Math.PI / 2;
      mainRotor.rotation.y += 0.45;

      // Submergence Highlights for Buildings & Bridge
      buildingMeshes.forEach(({ mesh, baseY }) => {
        if (baseY < water.position.y + 0.15) {
          (mesh.material as THREE.MeshStandardMaterial).color.setHex(0xef4444); // Red alert for flooded buildings
        } else {
          (mesh.material as THREE.MeshStandardMaterial).color.setHex(0x94a3b8);
        }
      });

      // Check Bridge Submergence
      if (bridgeDeck.position.y < water.position.y + 0.1) {
        (bridgeMat as THREE.MeshStandardMaterial).color.setHex(0xd97706); // Amber alert bridge closed
      } else {
        (bridgeMat as THREE.MeshStandardMaterial).color.setHex(0x64748b);
      }

      population.visible = showPopulationRef.current;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    // 17. Cleanup on Unmount
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      ro.disconnect();

      container.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("touchstart", onTouchStart);
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("touchend", onTouchEnd);

      renderer.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      popGeo.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      embankmentMat.dispose();
      breachMat.dispose();
      bridgeMat.dispose();
      trunkMat.dispose();
      foliageMat.dispose();
      buildingMaterials.forEach((m) => m.dispose());
      copterBody.geometry.dispose();
      rotorGeo.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []); // Mounted once, updated continuously via refs

  return <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />;
}