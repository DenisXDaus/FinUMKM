"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const MODEL_URL = "/models/rooster-ai-assistant.glb";
const stillSnapshotCache = new Map();

/**
 * InteractiveClayRobot — Viewer 3D WebGL (Three.js) untuk rooster-ai-assistant.glb
 * - Mendukung animasi bawaan GLB: Idle, HoverWave, dan Talk dengan transisi cross-fade mulus
 * - Pencahayaan studio (RoomEnvironment PMREM + Key/Rim/Fill lights) agar material clearcoat & sheen tampil 3D nyata
 * - Mengikuti arah kursor secara halus, melambai saat di-hover/klik, dan jeda otomatis saat keluar layar
 */
export default function InteractiveClayRobot({
  size = "md", // "sm" | "md" | "lg" | "xl"
  mood = "idle", // "idle" | "thinking" | "happy"
  showBody = false,
  halfBody = false,
  headOnly = false,
  peekPose = false, // Pose mengintip: sayap mencengkeram ujung atas, hanya kepala ikut kursor
  still = false,
  interactivePoke = false,
  className = "",
}) {
  const containerRef = useRef(null);
  const cacheKey = `${headOnly}-${halfBody}-${peekPose}`;
  const [stillSrc, setStillSrc] = useState(() =>
    still ? stillSnapshotCache.get(cacheKey) || null : null
  );
  const [isLoaded, setIsLoaded] = useState(() => Boolean(still && stillSnapshotCache.get(cacheKey)));

  const moodRef = useRef(mood);
  moodRef.current = mood;

  const hoverRef = useRef(false);
  const pokeUntilRef = useRef(0);
  const pokeSpinRef = useRef(0);

  const dims =
    size === "xl"
      ? "h-64 w-64 sm:h-72 sm:w-72 lg:h-80 lg:w-80"
      : size === "lg"
      ? "h-36 w-36 sm:h-40 sm:w-40"
      : size === "sm"
      ? "h-12 w-12"
      : halfBody
      ? "h-16 w-16"
      : showBody
      ? "h-24 w-24"
      : "h-16 w-16";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    if (still && stillSnapshotCache.has(cacheKey)) {
      setStillSrc(stillSnapshotCache.get(cacheKey));
      setIsLoaded(true);
      return undefined;
    }

    let disposed = false;
    let rafId = 0;
    let isVisible = true;

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const scene = new THREE.Scene();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.18, 4.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: still,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // Studio environment untuk kilau clearcoat & sheen
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf0f7ff, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(3.2, 4.5, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(-3.5, 2.2, -3.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.55);
    fillLight.position.set(-2.5, -1.0, 3.0);
    scene.add(fillLight);

    // Pivot wrapper untuk rotasi mengikuti kursor & efek lompat halus
    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    let mixer = null;
    const actions = {};
    let currentActionName = null;

    // Referensi node untuk mode peekPose (badan diam, hanya kepala ikut kursor, sayap melambai saat diklik)
    let headNode = null;
    let bodyNode = null;
    const headBaseQuat = new THREE.Quaternion();
    const bodyBasePos = new THREE.Vector3();
    const headOffsetQuat = new THREE.Quaternion();
    const headOffsetEuler = new THREE.Euler(0, 0, 0, "YXZ");

    const switchAction = (nextName) => {
      if (!actions[nextName] || currentActionName === nextName) return;
      const nextAction = actions[nextName];
      const prevAction = currentActionName ? actions[currentActionName] : null;
      nextAction.reset();
      nextAction.fadeIn(0.28);
      nextAction.play();
      if (prevAction && prevAction !== nextAction) {
        prevAction.fadeOut(0.28);
      }
      currentActionName = nextName;
    };

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;

        if (headOnly) {
          // Sembunyikan tubuh/sayap/ekor/kaki agar hanya kepala 3D (HeadPivot) yang tampil bersih
          const hideNames = [
            "GroundShadow",
            "TorsoMesh",
            "RightWingShoulder",
            "LeftWingPivot",
            "TailPivot",
            "LegLeft",
            "LegRight",
          ];
          for (const name of hideNames) {
            const node = root.getObjectByName(name);
            if (node) node.visible = false;
          }

          root.updateMatrixWorld(true);
          const headNode = root.getObjectByName("HeadPivot") || root;
          const headBox = new THREE.Box3().setFromObject(headNode);
          const headSize = new THREE.Vector3();
          const headCenter = new THREE.Vector3();
          headBox.getSize(headSize);
          headBox.getCenter(headCenter);

          const maxAxis = Math.max(headSize.x, headSize.y, headSize.z) || 1;
          const targetScale = 2.45 / maxAxis;
          root.scale.setScalar(targetScale);

          root.position.set(
            -headCenter.x * targetScale,
            -headCenter.y * targetScale,
            -headCenter.z * targetScale
          );
          camera.position.set(0, 0.02, 4.1);
        } else if (peekPose) {
          // Mode berdiri utuh menghadap depan: badan diam, hanya kepala ikut kursor, sayap melambai saat diklik
          const shadowNode = root.getObjectByName("GroundShadow");
          if (shadowNode) shadowNode.visible = false;

          headNode = root.getObjectByName("HeadPivot");
          bodyNode = root.getObjectByName("BodyGroup");
          if (headNode) headBaseQuat.copy(headNode.quaternion);
          if (bodyNode) bodyBasePos.copy(bodyNode.position);

          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const boxSize = new THREE.Vector3();
          const boxCenter = new THREE.Vector3();
          box.getSize(boxSize);
          box.getCenter(boxCenter);

          const maxAxis = Math.max(boxSize.x, boxSize.y, boxSize.z) || 1;
          const targetScale = 2.35 / maxAxis;
          root.scale.setScalar(targetScale);

          root.position.set(
            -boxCenter.x * targetScale,
            -boxCenter.y * targetScale - 0.04,
            -boxCenter.z * targetScale
          );
        } else if (halfBody) {
          // Mode potret setengah badan close-up di dalam bingkai lingkaran (seperti avatar 3D)
          const shadowNode = root.getObjectByName("GroundShadow");
          if (shadowNode) shadowNode.visible = false;

          const box = new THREE.Box3().setFromObject(root);
          const boxSize = new THREE.Vector3();
          const boxCenter = new THREE.Vector3();
          box.getSize(boxSize);
          box.getCenter(boxCenter);

          const maxAxis = Math.max(boxSize.x, boxSize.y, boxSize.z) || 1;
          const targetScale = 3.55 / maxAxis;
          root.scale.setScalar(targetScale);

          root.position.set(
            -boxCenter.x * targetScale,
            -boxCenter.y * targetScale - 0.56,
            -boxCenter.z * targetScale
          );
          camera.position.set(0, 0.22, 3.65);
        } else {
          // Hitung bounding box agar seluruh model otomatis terpusat & pas di frame
          const box = new THREE.Box3().setFromObject(root);
          const boxSize = new THREE.Vector3();
          const boxCenter = new THREE.Vector3();
          box.getSize(boxSize);
          box.getCenter(boxCenter);

          const maxAxis = Math.max(boxSize.x, boxSize.y, boxSize.z) || 1;
          const targetScale = 2.35 / maxAxis;
          root.scale.setScalar(targetScale);

          root.position.set(
            -boxCenter.x * targetScale,
            -boxCenter.y * targetScale - 0.04,
            -boxCenter.z * targetScale
          );
        }

        pivotGroup.add(root);

        if (!still && gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(root);
          for (const clip of gltf.animations) {
            actions[clip.name] = mixer.clipAction(clip);
          }
          const initial =
            actions.Idle ? "Idle" : gltf.animations[0].name;
          actions[initial].play();
          currentActionName = initial;
        }

        if (still) {
          renderer.render(scene, camera);
          try {
            const dataUrl = renderer.domElement.toDataURL("image/png");
            stillSnapshotCache.set(cacheKey, dataUrl);
            setStillSrc(dataUrl);
            if (renderer.domElement.parentNode === container) {
              container.removeChild(renderer.domElement);
            }
            envRT.dispose();
            renderer.dispose();
          } catch {
            // fallback: keep rendered canvas
          }
        }

        setIsLoaded(true);
      },
      undefined,
      (err) => {
        console.error("Gagal memuat model 3D rooster-ai-assistant.glb:", err);
      }
    );

    // Pelacakan kursor global
    const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
    const onPointerMove = (e) => {
      if (reduceMotion) return;
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = Math.max(window.innerWidth * 0.42, 220);
      const ry = Math.max(window.innerHeight * 0.42, 220);
      pointer.targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / rx));
      pointer.targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / ry));
    };

    const onPointerLeaveWindow = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    if (!still) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("blur", onPointerLeaveWindow);
      document.addEventListener("mouseleave", onPointerLeaveWindow);
    }

    const resize = () => {
      if (disposed) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (still) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
    });
    if (!still) {
      intersectionObserver.observe(container);
    }

    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = (timestamp) => {
      if (disposed || still) return;
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      const now = performance.now();

      // Pilih animasi bawaan GLB sesuai mood / hover / klik
      if (mixer) {
        const isPoked = now < pokeUntilRef.current;
        const m = moodRef.current;
        if (peekPose) {
          // Saat diklik/ditekan, jalankan animasi sayap melambai bawaan GLB (HoverWave)
          if (isPoked && actions.HoverWave) {
            switchAction("HoverWave");
          } else if (actions.Idle) {
            switchAction("Idle");
          }
        } else if (m === "thinking" && actions.Talk) {
          switchAction("Talk");
        } else if ((isPoked || hoverRef.current || m === "happy") && actions.HoverWave) {
          switchAction("HoverWave");
        } else if (actions.Idle) {
          switchAction("Idle");
        }
        mixer.update(reduceMotion ? 0 : dt);
      }

      // Smooth spring lerp mengikuti kursor
      const lerp = 1 - Math.exp(-dt * 6.5);
      pointer.curX += (pointer.targetX - pointer.curX) * lerp;
      pointer.curY += (pointer.targetY - pointer.curY) * lerp;

      // Efek pantulan ringan saat diklik
      if (pokeSpinRef.current > 0.001) {
        pokeSpinRef.current *= Math.exp(-dt * 7.5);
      } else {
        pokeSpinRef.current = 0;
      }

      if (peekPose) {
        // Badan diam terkunci di tempat, hanya leher-kepala yang menoleh mengikuti kursor (tidak pernah terakumulasi)
        if (bodyNode) bodyNode.position.copy(bodyBasePos);
        if (headNode) {
          headNode.quaternion.copy(headBaseQuat);
          if (!reduceMotion) {
            headOffsetEuler.set(
              pointer.curY * 0.32,
              pointer.curX * 0.65,
              0,
              "YXZ"
            );
            headOffsetQuat.setFromEuler(headOffsetEuler);
            headNode.quaternion.multiply(headOffsetQuat);
          }
        }
      } else if (!reduceMotion) {
        const floatY = Math.sin(now * 0.0024) * 0.045;
        const hopY = Math.sin(pokeSpinRef.current * Math.PI) * 0.16;
        pivotGroup.position.y = floatY + hopY;
        pivotGroup.rotation.y = pointer.curX * 0.52;
        pivotGroup.rotation.x = pointer.curY * 0.24;
      }

      renderer.render(scene, camera);
    };

    if (!still) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (!still) {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", onPointerLeaveWindow);
        document.removeEventListener("mouseleave", onPointerLeaveWindow);
      }

      if (mixer) mixer.stopAllAction();
      timer.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [headOnly, halfBody, peekPose, still, cacheKey]);

  const handleClick = () => {
    if (!interactivePoke) return;
    pokeUntilRef.current = performance.now() + 2200;
    pokeSpinRef.current = 1;
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onClick={handleClick}
      className={`relative select-none ${dims} ${
        interactivePoke ? "cursor-pointer" : ""
      } ${className}`}
    >
      {stillSrc && (
        <img
          src={stillSrc}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full object-contain"
        />
      )}
      {!isLoaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-8 w-8 animate-pulse rounded-full bg-blue-400/25" />
        </div>
      )}
    </div>
  );
}
