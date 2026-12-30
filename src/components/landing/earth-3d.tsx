"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * NOTE ON IMPLEMENTATION: this component intentionally uses Three.js
 * directly via a manual render loop instead of @react-three/fiber.
 * The installed @react-three/fiber@8.x line depends on
 * react-reconciler@^0.27.0, whose internals expect the React 19
 * shared-internals shape; against React 18.3.1 this throws
 * "Cannot read properties of undefined (reading 'ReactCurrentOwner')"
 * at module-evaluation time (inside R3F's events module), before any
 * component code runs — so the fix can't live in how <Canvas> is used.
 * Since this globe is a static, non-interactive decorative element,
 * driving Three.js directly sidesteps the broken dependency entirely
 * and is also lighter weight.
 *
 * Timing note: rotation uses performance.now() deltas directly rather
 * than THREE.Clock, since THREE.Clock's getDelta()/getElapsedTime()
 * combination was observed returning a delta of ~0 every frame in this
 * setup (likely a Strict-Mode-related internal state issue), which
 * silently froze the rotation despite the render loop running fine.
 */

interface Hotspot {
  lat: number;
  lng: number;
  intensity: "critical" | "warning";
}

const hotspots: Hotspot[] = [
  { lat: 25.6, lng: 85.1, intensity: "critical" }, // Bihar, India (command center)
  { lat: 23.7, lng: 90.4, intensity: "warning" }, // Bangladesh
  { lat: 14.6, lng: 121.0, intensity: "critical" }, // Philippines
  { lat: -3.4, lng: 114.0, intensity: "warning" }, // Indonesia
  { lat: 35.7, lng: 139.7, intensity: "warning" }, // Japan
  { lat: 9.1, lng: -79.4, intensity: "warning" }, // Panama
  { lat: 33.4, lng: 36.3, intensity: "warning" }, // Eastern Mediterranean
  { lat: -1.3, lng: 36.8, intensity: "critical" }, // East Africa
  { lat: 19.4, lng: -99.1, intensity: "warning" }, // Mexico
];

const COMMAND_CENTER = { lat: 25.6, lng: 85.1 };

// Arcs connect the command center to every other monitored hotspot,
// generated automatically so new hotspots stay connected without
// needing a manually maintained arcs list.
const arcs: { from: { lat: number; lng: number }; to: { lat: number; lng: number } }[] = hotspots
  .filter((h) => !(h.lat === COMMAND_CENTER.lat && h.lng === COMMAND_CENTER.lng))
  .map((h) => ({ from: COMMAND_CENTER, to: { lat: h.lat, lng: h.lng } }));

const GLOBE_RADIUS = 2.2;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

function buildArcCurve(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  const start = latLngToVector3(from.lat, from.lng, GLOBE_RADIUS + 0.01);
  const end = latLngToVector3(to.lat, to.lng, GLOBE_RADIUS + 0.01);
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const midLength = mid.length();
  mid.normalize().multiplyScalar(midLength + 0.55);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

function buildAmbientParticlePositions(count: number): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 3.4 + Math.random() * 1.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = radius * Math.cos(phi);
  }
  return arr;
}

/**
 * Hero centerpiece: a slowly rotating, photorealistic Earth (day-texture
 * with night-side city lights and a drifting cloud layer), overlaid with
 * pulsing disaster hotspot markers and faint connection arcs radiating
 * from the command center's home region. Built with plain Three.js and
 * a manual requestAnimationFrame loop — restrained visuals (no
 * starfields, no neon) matching the "calm during crisis" direction.
 */
export function Earth3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let instanceActive = true;
    let frameId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(5, 3, 5);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x60a5fa, 0.3);
    fill.position.set(-5, -2, -5);
    scene.add(fill);

    // Globe group (rotates as a whole)
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Real Earth textures: day map (continents/oceans), night map (city
    // lights, used as an emissive map so they glow on the dark side),
    // and a semi-transparent cloud layer rendered as a slightly larger
    // shell so clouds appear to float just above the surface.
    const textureLoader = new THREE.TextureLoader();
    const earthDayTexture = textureLoader.load(
      "https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg"
    );
    const earthNightTexture = textureLoader.load(
      "https://unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg"
    );
    const cloudTexture = textureLoader.load(
      "https://unpkg.com/three-globe@2.31.1/example/img/earth-clouds.png"
    );

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64),
      new THREE.MeshStandardMaterial({
        map: earthDayTexture,
        roughness: 0.85,
        metalness: 0.1,
        emissiveMap: earthNightTexture,
        emissive: 0xffffff,
        emissiveIntensity: 0.5,
      })
    );
    globeGroup.add(sphere);

    // Faint grid kept very subtle now that the real texture carries
    // the visual detail — mostly just a hint of lat/lng structure.
    const wireframe = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS + 0.005, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, wireframe: true, transparent: true, opacity: 0.04 })
    );
    globeGroup.add(wireframe);

    // Cloud layer, rotates independently and slightly faster than the
    // globe itself for a subtle weather/parallax effect.
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS + 0.015, 64, 64),
      new THREE.MeshStandardMaterial({
        map: cloudTexture,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      })
    );
    globeGroup.add(clouds);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS + 0.12, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.12, side: THREE.BackSide })
    );
    globeGroup.add(atmosphere);

    // Hotspot markers (core + soft halo), scale-animated per frame
    const hotspotMeshes: { group: THREE.Group; phase: number }[] = [];
    hotspots.forEach((h) => {
      const position = latLngToVector3(h.lat, h.lng, GLOBE_RADIUS + 0.02);
      const color = h.intensity === "critical" ? 0xef4444 : 0xf59e0b;

      const group = new THREE.Group();
      group.position.copy(position);

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 16),
        new THREE.MeshBasicMaterial({ color })
      );
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 16, 16),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25 })
      );
      group.add(core, halo);
      globeGroup.add(group);

      hotspotMeshes.push({ group, phase: h.lat });
    });

    // Connection arcs — one from the command center to every other hotspot
    arcs.forEach((arc) => {
      const curve = buildArcCurve(arc.from, arc.to);
      const points = curve.getPoints(48);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.35 })
      );
      globeGroup.add(line);
    });

    // Ambient particles (slow independent rotation)
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(buildAmbientParticlePositions(180), 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.02, transparent: true, opacity: 0.5, sizeAttenuation: true })
    );
    scene.add(particles);

    // Responsive sizing
    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (clientWidth === 0 || clientHeight === 0) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Manual timing via performance.now() — see note at top of file for why.
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = () => {
      if (!instanceActive) return;

      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      globeGroup.rotation.y += delta * 0.05;
      clouds.rotation.y += delta * 0.07;
      particles.rotation.y = elapsed * 0.015;

      hotspotMeshes.forEach(({ group, phase }) => {
        const scale = 1 + Math.sin(elapsed * 2.4 + phase) * 0.35;
        group.scale.setScalar(scale);
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      instanceActive = false;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.dispose();

      sphere.geometry.dispose();
      (sphere.material as THREE.Material).dispose();
      earthDayTexture.dispose();
      earthNightTexture.dispose();

      wireframe.geometry.dispose();
      (wireframe.material as THREE.Material).dispose();

      clouds.geometry.dispose();
      (clouds.material as THREE.Material).dispose();
      cloudTexture.dispose();

      atmosphere.geometry.dispose();
      (atmosphere.material as THREE.Material).dispose();

      particleGeometry.dispose();
      (particles.material as THREE.Material).dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />;
}
