import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CONTINENT_POLYGONS = [
  [[-168,72],[-52,72],[-52,18],[-82,5],[-105,20],[-168,72]],
  [[-82,12],[-34,-8],[-52,-56],[-72,-55],[-82,12]],
  [[-18,36],[40,36],[60,12],[35,-35],[18,-35],[-18,36]],
  [[-10,36],[40,36],[55,70],[20,72],[-10,36]],
  [[68,55],[150,55],[175,18],[120,-10],[68,-20],[68,55]],
  [[112,-10],[155,-10],[178,-46],[135,-48],[112,-10]],
] as [number, number][][];

function pointInPolygon(lon: number, lat: number, polygon: [number, number][]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function latLonToVector(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

export default function CyberGlobeBackground() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setFallback(true);
      return;
    }

    let cancelled = false;
    let renderer: any;
    let frame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let globeVisible = true;
    let removeVisibilityListener: (() => void) | null = null;

    const init = () => {
      try {
        if (cancelled) return;

        const probe = document.createElement("canvas");
        if (!probe.getContext("webgl2") && !probe.getContext("webgl")) {
          setFallback(true);
          return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0.15, 8.7);

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: window.devicePixelRatio < 2,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 2 : 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = "armoryx-cyber-globe__canvas";
        host.appendChild(renderer.domElement);

        const globe = new THREE.Group();
        globe.position.set(0, -2.08, 0);
        scene.add(globe);

        const radius = 2.22;
        const particlePositions: number[] = [];
        const particleColors: number[] = [];
        const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
        const targetParticles = lowPower ? 6000 : 11000;
        let attempts = 0;
        while (particlePositions.length / 3 < targetParticles && attempts < targetParticles * 12) {
          attempts++;
          const lon = Math.random() * 360 - 180;
          const lat = Math.random() * 140 - 70;
          if (!CONTINENT_POLYGONS.some((polygon) => pointInPolygon(lon, lat, polygon))) continue;
          const point = latLonToVector(lat, lon, radius);
          particlePositions.push(point.x, point.y, point.z);
          const colorMix = Math.random();
          particleColors.push(1, 0.035 + colorMix * 0.055, 0.035);
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute("position", new THREE.Float32BufferAttribute(particlePositions, 3));
        particleGeometry.setAttribute("color", new THREE.Float32BufferAttribute(particleColors, 3));
        const particleMaterial = new THREE.PointsMaterial({
          size: lowPower ? 0.018 : 0.014,
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        globe.add(new THREE.Points(particleGeometry, particleMaterial));

        const oceanPositions: number[] = [];
        for (let i = 0; i < (lowPower ? 800 : 1400); i++) {
          const lon = Math.random() * 360 - 180;
          const lat = Math.random() * 140 - 70;
          if (CONTINENT_POLYGONS.some((polygon) => pointInPolygon(lon, lat, polygon))) continue;
          const point = latLonToVector(lat, lon, radius * 0.995);
          oceanPositions.push(point.x, point.y, point.z);
        }
        const oceanGeometry = new THREE.BufferGeometry();
        oceanGeometry.setAttribute("position", new THREE.Float32BufferAttribute(oceanPositions, 3));
        globe.add(new THREE.Points(oceanGeometry, new THREE.PointsMaterial({
          color: 0xff3030,
          size: 0.008,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })));

        const gridMaterial = new THREE.LineBasicMaterial({
          color: 0xff3030,
          transparent: true,
          opacity: 0.12,
          blending: THREE.AdditiveBlending,
        });
        for (let lat = -60; lat <= 60; lat += 30) {
          const points: any[] = [];
          for (let lon = -180; lon <= 180; lon += 6) {
            const point = latLonToVector(lat, lon, radius * 1.006);
            points.push(new THREE.Vector3(point.x, point.y, point.z));
          }
          globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), gridMaterial));
        }
        for (let lon = -180; lon < 180; lon += 30) {
          const points: any[] = [];
          for (let lat = -78; lat <= 78; lat += 6) {
            const point = latLonToVector(lat, lon, radius * 1.006);
            points.push(new THREE.Vector3(point.x, point.y, point.z));
          }
          globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), gridMaterial));
        }

        const atmosphere = new THREE.Mesh(
          new THREE.SphereGeometry(radius * 1.035, 48, 32),
          new THREE.ShaderMaterial({
            transparent: true,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            uniforms: { glowColor: { value: new THREE.Color(0xff3030) } },
            vertexShader: "varying vec3 vNormal; void main(){vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
            fragmentShader: "uniform vec3 glowColor; varying vec3 vNormal; void main(){float rim=pow(0.78-dot(vNormal,vec3(0.0,0.0,1.0)),2.5);gl_FragColor=vec4(glowColor,rim*.72);}",
          }),
        );
        globe.add(atmosphere);

        const locations = [
          [37.7749, -122.4194],
          [51.5072, -0.1276],
          [28.6139, 77.209],
          [35.6762, 139.6503],
          [1.3521, 103.8198],
          [-33.8688, 151.2093],
          [25.2048, 55.2708],
        ] as [number, number][];
        const locationVectors = locations.map(([lat, lon]) => {
          const point = latLonToVector(lat, lon, radius * 1.018);
          return new THREE.Vector3(point.x, point.y, point.z);
        });
        const indicators: any[] = [];
        locationVectors.forEach((point) => {
          const indicator = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xff3030 }),
          );
          indicator.position.copy(point);
          globe.add(indicator);
          indicators.push(indicator);
        });

        const connectionPairs = [[0, 1], [1, 2], [2, 4], [4, 5], [2, 6], [0, 3]];
        const pulses: { mesh: any; curve: any; offset: number }[] = [];
        connectionPairs.forEach(([startIndex, endIndex], pairIndex) => {
          const start = locationVectors[startIndex];
          const end = locationVectors[endIndex];
          const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.48);
          const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
          globe.add(new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
            new THREE.LineBasicMaterial({
              color: 0xff3030,
              transparent: true,
              opacity: 0.34,
              blending: THREE.AdditiveBlending,
            }),
          ));
          const pulse = new THREE.Mesh(
            new THREE.SphereGeometry(0.028, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffff }),
          );
          globe.add(pulse);
          pulses.push({ mesh: pulse, curve, offset: pairIndex * 0.17 });
        });

        const resize = () => {
          if (!hostRef.current) return;
          const width = hostRef.current.clientWidth;
          const height = hostRef.current.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          const isNarrow = width / height < 0.82;
          camera.position.z = isNarrow ? 10.35 : 8.7;
          if (isNarrow) {
            globe.position.set(0, -1.48, 0);
            globe.scale.setScalar(Math.min(0.82, Math.max(0.68, width / 520)));
          } else {
            globe.position.set(width > 1100 ? 2.45 : 1.95, -1.78, 0);
            globe.scale.setScalar(width > 1100 ? 0.78 : 0.72);
          }
          camera.updateProjectionMatrix();
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        const clock = new THREE.Clock();
        const render = () => {
          if (cancelled) return;
          if (globeVisible) {
            const elapsed = clock.getElapsedTime();
            globe.rotation.y = elapsed * 0.075;
            indicators.forEach((indicator, index) => {
              const pulse = 0.8 + Math.sin(elapsed * 2.1 + index) * 0.25;
              indicator.scale.setScalar(pulse);
            });
            pulses.forEach((pulse, index) => {
              const progress = (elapsed * (0.09 + index * 0.006) + pulse.offset) % 1;
              pulse.mesh.position.copy(pulse.curve.getPoint(progress));
            });
            atmosphere.material.uniforms.glowColor.value.setHSL(0, 1, 0.59 + Math.sin(elapsed * 0.8) * 0.025);
            renderer.render(scene, camera);
          }
          frame = requestAnimationFrame(render);
        };

        const updateVisibility = () => {
          const hero = document.querySelector<HTMLElement>(".armoryx-hero");
          if (!hero) return;
          const rect = hero.getBoundingClientRect();
          globeVisible = rect.bottom > 0 && rect.top < window.innerHeight;
          host.classList.toggle("is-offscreen", !globeVisible);
        };
        updateVisibility();
        window.addEventListener("scroll", updateVisibility, { passive: true });
        removeVisibilityListener = () => window.removeEventListener("scroll", updateVisibility);
        render();
        setFallback(false);
      } catch (error) {
        console.warn("Cyber globe unavailable; using fallback.", error);
        if (!cancelled) setFallback(true);
      }
    };

    init();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      removeVisibilityListener?.();
      renderer?.dispose?.();
      if (renderer?.domElement?.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={hostRef} className={`armoryx-cyber-globe ${fallback ? "armoryx-cyber-globe--fallback" : ""}`} aria-hidden="true">
      {fallback && <div className="armoryx-cyber-globe__fallback" />}
    </div>
  );
}
