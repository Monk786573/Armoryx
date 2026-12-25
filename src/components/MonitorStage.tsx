import { useEffect, useRef, useState } from "react";

const THREE_URL =
  "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

type MonitorStageProps = {
  activeStep: number;
  mode?: "hero" | "workflow";
};

export default function MonitorStage({ activeStep, mode = "workflow" }: MonitorStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeStepRef = useRef(activeStep);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    activeStepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }

    let cancelled = false;
    let renderer: any;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let monitor: any;
    let updateHeroProgress: (() => void) | null = null;

    const init = async () => {
      try {
        const THREE = await import(/* @vite-ignore */ THREE_URL);
        if (cancelled || !hostRef.current) return;

        const probe = document.createElement("canvas");
        if (!probe.getContext("webgl2") && !probe.getContext("webgl")) {
          setFallback(true);
          return;
        }

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);

        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(0, 0.15, 8.2);

        renderer = new THREE.WebGLRenderer({
          antialias: window.devicePixelRatio < 2,
          alpha: false,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setClearColor(0x000000, 1);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.className = "armoryx-monitor-stage__canvas";
        host.appendChild(renderer.domElement);

        const monitorGroup = new THREE.Group();
        monitor = monitorGroup;
        scene.add(monitorGroup);

        const silver = new THREE.MeshStandardMaterial({
          color: 0xbfc1c4,
          metalness: 0.72,
          roughness: 0.28,
        });
        const darkSilver = new THREE.MeshStandardMaterial({
          color: 0x6f7276,
          metalness: 0.68,
          roughness: 0.32,
        });
        const bezel = new THREE.MeshStandardMaterial({
          color: 0x050505,
          metalness: 0.18,
          roughness: 0.48,
        });

        const displayBack = new THREE.Mesh(
          new THREE.BoxGeometry(6.2, 3.58, 0.18),
          bezel,
        );
        displayBack.position.y = 1.18;
        monitorGroup.add(displayBack);

        const screenCanvas = document.createElement("canvas");
        screenCanvas.width = 1024;
        screenCanvas.height = 576;
        const screenContext = screenCanvas.getContext("2d");
        if (screenContext) {
          screenContext.fillStyle = "#000000";
          screenContext.fillRect(0, 0, screenCanvas.width, screenCanvas.height);
          screenContext.fillStyle = "rgba(255,48,48,.025)";
          screenContext.fillRect(0, 0, screenCanvas.width, screenCanvas.height);
          screenContext.fillStyle = "#FFFFFF";
          screenContext.font = "400 22px monospace";
          screenContext.fillText("ARMORYX://SYSTEM", 54, 56);
          screenContext.fillStyle = "#FF3030";
          screenContext.font = "400 25px monospace";
          const terminalLines = [
            "initializing incident interface...",
            "[ OK ] evidence workspace mounted",
            "[ OK ] source registry reachable",
            "[ OK ] timeline engine ready",
            "awaiting input_",
          ];
          terminalLines.forEach((line, index) => {
            screenContext.fillText(line, 54, 132 + index * 47);
          });
        }

        const screenTexture = new THREE.CanvasTexture(screenCanvas);
        screenTexture.colorSpace = THREE.SRGBColorSpace;
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(5.94, 3.34),
          new THREE.MeshBasicMaterial({ map: screenTexture }),
        );
        screen.position.set(0, 1.18, 0.101);
        monitorGroup.add(screen);

        const neck = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.92, 0.26),
          darkSilver,
        );
        neck.position.set(0, -1.02, -0.08);
        monitorGroup.add(neck);

        const chin = new THREE.Mesh(
          new THREE.BoxGeometry(6.2, 0.18, 0.19),
          darkSilver,
        );
        chin.position.set(0, -0.61, 0.08);
        monitorGroup.add(chin);

        const led = new THREE.Mesh(
          new THREE.SphereGeometry(0.035, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xff3030 }),
        );
        led.position.set(2.72, -0.61, 0.19);
        monitorGroup.add(led);

        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(3.52, 0.13, 0.92),
          silver,
        );
        foot.position.set(0, -1.62, 0.12);
        foot.scale.set(1, 1, 0.78);
        foot.rotation.x = -0.02;
        monitorGroup.add(foot);

        const baseStem = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.08, 0.76),
          silver,
        );
        baseStem.position.set(0, -1.55, 0.18);
        monitorGroup.add(baseStem);

        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(30, 30),
          new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.78 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.78;
        floor.receiveShadow = true;
        scene.add(floor);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 1.5));
        const key = new THREE.DirectionalLight(0xffffff, 3.2);
        key.position.set(-4, 7, 6);
        key.castShadow = true;
        scene.add(key);
        const red = new THREE.PointLight(0xff3030, 18, 12);
        red.position.set(4, 0.5, 3);
        scene.add(red);

        monitorGroup.rotation.set(-0.03, -0.28, 0);
        monitorGroup.position.y = -0.02;

        const resize = () => {
          if (!hostRef.current) return;
          const width = hostRef.current.clientWidth;
          const height = hostRef.current.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        let heroProgress = 0;
        updateHeroProgress = () => {
          if (mode !== "hero" || !host.closest(".armoryx-hero")) return;
          const hero = host.closest(".armoryx-hero") as HTMLElement;
          const rect = hero.getBoundingClientRect();
          const distance = Math.max(1, rect.height);
          heroProgress = THREE.MathUtils.clamp(-rect.top / (distance * 0.72), 0, 1);
        };
        if (mode === "hero") {
          window.addEventListener("scroll", updateHeroProgress, { passive: true });
          updateHeroProgress();
        }

        const orientations = [
          { x: -0.03, y: -0.28, z: 0.01 },
          { x: 0.02, y: 0.16, z: -0.015 },
          { x: -0.06, y: -0.12, z: 0.025 },
          { x: 0.01, y: 0.25, z: -0.02 },
        ];

        let targetOrientation = orientations[activeStepRef.current] || orientations[0];
        const clock = new THREE.Clock();
        const render = () => {
          if (cancelled) return;
          const next = orientations[activeStepRef.current] || orientations[0];
          targetOrientation = next;
          const delta = Math.min(clock.getDelta(), 0.05);
          const smoothing = 1 - Math.pow(0.001, delta);
          monitorGroup.rotation.x += (targetOrientation.x - monitorGroup.rotation.x) * smoothing;
          monitorGroup.rotation.y += (targetOrientation.y - monitorGroup.rotation.y) * smoothing;
          monitorGroup.rotation.z += (targetOrientation.z - monitorGroup.rotation.z) * smoothing;
          if (mode === "hero") {
            const eased = heroProgress * heroProgress * (3 - 2 * heroProgress);
            camera.position.z = THREE.MathUtils.lerp(8.2, 1.18, eased);
            camera.position.y = THREE.MathUtils.lerp(0.15, 0.08, eased);
            monitorGroup.position.y =
              THREE.MathUtils.lerp(-0.02, 0.12, eased) +
              Math.sin(performance.now() / 1700) * (window.innerWidth < 768 ? 0.015 : 0.035);
            monitorGroup.scale.setScalar(THREE.MathUtils.lerp(1, 2.18, eased));
          } else {
            monitorGroup.position.y =
              -0.02 + Math.sin(performance.now() / 1700) * (window.innerWidth < 768 ? 0.015 : 0.035);
          }
          renderer.render(scene, camera);
          animationFrame = requestAnimationFrame(render);
        };
        render();
        setFallback(false);
      } catch (error) {
        console.warn("MonitorStage unavailable; using the 2D fallback.", error);
        if (!cancelled) setFallback(true);
      }
    };

    init();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      if (mode === "hero" && updateHeroProgress) {
        window.removeEventListener("scroll", updateHeroProgress);
      }
      renderer?.dispose?.();
      if (renderer?.domElement?.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={`armoryx-monitor-stage ${fallback ? "armoryx-monitor-stage--fallback" : ""}`}
      aria-label="Scroll-synchronized ArmoryX monitor"
    >
      {fallback && (
        <div className="armoryx-monitor-stage__fallback" aria-hidden="true">
          <div className="armoryx-monitor-stage__fallback-screen">
            <span>ARMORY<span>X</span></span>
            <small>INCIDENT INTELLIGENCE</small>
          </div>
          <div className="armoryx-monitor-stage__fallback-neck" />
          <div className="armoryx-monitor-stage__fallback-base" />
        </div>
      )}
    </div>
  );
}
