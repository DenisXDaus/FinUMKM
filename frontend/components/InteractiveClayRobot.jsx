"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const MODEL_URL = "/models/rooster-ai-assistant.glb";
const PIVOT_BOUNDARIES = new Set([
  "GroundShadow",
  "BodyGroup",
  "HeadPivot",
  "LowerBeakPivot",
  "RightWingShoulder",
  "RightWingWrist",
  "TailPivot",
]);
const MERGE_PIVOTS = [
  "BodyGroup",
  "HeadPivot",
  "LowerBeakPivot",
  "RightWingShoulder",
  "RightWingWrist",
  "TailPivot",
];

const stillSnapshotCache = new Map();
let gltfTemplatePromise = null;

function downgradePhysicalMaterials(root) {
  const matCache = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const convert = (mat) => {
      if (!mat || !mat.isMeshPhysicalMaterial) return mat;
      if (matCache.has(mat)) return matCache.get(mat);
      const clearcoatBoost = (mat.clearcoat || 0) * 0.38;
      const std = new THREE.MeshStandardMaterial({
        name: mat.name,
        color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
        map: mat.map || null,
        emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000),
        emissiveMap: mat.emissiveMap || null,
        emissiveIntensity: mat.emissiveIntensity ?? 1,
        metalness: mat.metalness ?? 0,
        roughness: Math.max(0.08, (mat.roughness ?? 0.5) * (1 - clearcoatBoost)),
        vertexColors: Boolean(mat.vertexColors),
        transparent: Boolean(mat.transparent),
        opacity: mat.opacity ?? 1,
        side: mat.side,
        flatShading: Boolean(mat.flatShading),
        envMapIntensity: 1.15,
      });
      mat.dispose();
      matCache.set(mat, std);
      return std;
    };
    obj.material = Array.isArray(obj.material)
      ? obj.material.map(convert)
      : convert(obj.material);
  });
}

function hasBoundaryDescendant(node) {
  if (PIVOT_BOUNDARIES.has(node.name)) return true;
  for (let i = 0; i < node.children.length; i++) {
    if (hasBoundaryDescendant(node.children[i])) return true;
  }
  return false;
}

function mergeStaticSubtrees(root) {
  root.updateMatrixWorld(true);

  for (const pivotName of MERGE_PIVOTS) {
    const pivot = root.getObjectByName(pivotName);
    if (!pivot) continue;

    const invPivot = new THREE.Matrix4().copy(pivot.matrixWorld).invert();
    const meshesToMerge = [];
    const removableChildren = [];

    const collectStatic = (node) => {
      if (node.isMesh && !Array.isArray(node.material) && node.geometry) {
        meshesToMerge.push(node);
      }
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (!PIVOT_BOUNDARIES.has(child.name)) {
          collectStatic(child);
        }
      }
    };

    for (let i = 0; i < pivot.children.length; i++) {
      const child = pivot.children[i];
      if (PIVOT_BOUNDARIES.has(child.name)) continue;
      if (hasBoundaryDescendant(child)) continue;
      removableChildren.push(child);
      collectStatic(child);
    }

    if (meshesToMerge.length <= 1) continue;

    const groups = new Map();
    for (const mesh of meshesToMerge) {
      const geom = mesh.geometry;
      const attrSig = Object.keys(geom.attributes).sort().join(",");
      const key = `${mesh.material.uuid}|${Boolean(geom.index)}|${attrSig}`;
      let group = groups.get(key);
      if (!group) {
        group = { material: mesh.material, meshes: [] };
        groups.set(key, group);
      }
      group.meshes.push(mesh);
    }

    const newMeshes = [];
    let failed = false;
    let groupIndex = 0;
    const relMatrix = new THREE.Matrix4();

    for (const group of groups.values()) {
      const transformed = group.meshes.map((mesh) => {
        relMatrix.multiplyMatrices(invPivot, mesh.matrixWorld);
        const cloned = mesh.geometry.clone();
        cloned.applyMatrix4(relMatrix);
        return cloned;
      });

      let finalGeom = null;
      if (transformed.length === 1) {
        finalGeom = transformed[0];
      } else {
        finalGeom = mergeGeometries(transformed, false);
        for (const g of transformed) g.dispose();
      }

      if (!finalGeom) {
        failed = true;
        break;
      }

      const mergedMesh = new THREE.Mesh(finalGeom, group.material);
      mergedMesh.name = `__merged_${pivotName}_${groupIndex++}`;
      newMeshes.push(mergedMesh);
    }

    if (failed) {
      for (const m of newMeshes) m.geometry?.dispose();
      continue;
    }

    for (const child of removableChildren) {
      pivot.remove(child);
    }
    for (const mesh of meshesToMerge) {
      mesh.geometry?.dispose();
    }
    for (const mesh of newMeshes) {
      pivot.add(mesh);
    }
  }

  root.updateMatrixWorld(true);
}

function loadOptimizedGltfTemplate() {
  if (!gltfTemplatePromise) {
    gltfTemplatePromise = fetch(MODEL_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then(
        (buf) =>
          new Promise((resolve, reject) => {
            const loader = new GLTFLoader();
            loader.parse(
              buf,
              "",
              (gltf) => {
                downgradePhysicalMaterials(gltf.scene);
                mergeStaticSubtrees(gltf.scene);
                resolve({
                  scene: gltf.scene,
                  animations: gltf.animations || [],
                });
              },
              reject
            );
          })
      )
      .catch((err) => {
        gltfTemplatePromise = null;
        throw err;
      });
  }
  return gltfTemplatePromise;
}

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
  const lastInteractionRef = useRef(0);
  const wakeLoopRef = useRef(null);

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
    let initRafId = 0;
    let cleanupScene = null;

    const initScene = () => {
      if (disposed) return;

      let rafId = 0;
      let isVisible = true;
      let isScrolling = false;
      let scrollIdleTimer = 0;
      let isModelReady = false;
      let settlingUntil = 0;
      let lastRenderTime = 0;
      let boundsRafId = 0;
      lastInteractionRef.current = performance.now();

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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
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
      const roomEnv = new RoomEnvironment();
      const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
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

    const onGltfLoaded = (gltf) => {
        if (disposed) return;

        const root = gltf.scene;

        if (headOnly) {
          // Sembunyikan tubuh/sayap/ekor/kaki agar hanya kepala 3D (HeadPivot) yang tampil bersih
          const shadowNode = root.getObjectByName("GroundShadow");
          if (shadowNode) shadowNode.visible = false;
          const bodyGroup = root.getObjectByName("BodyGroup");
          if (bodyGroup) {
            for (const child of bodyGroup.children) {
              if (child.name !== "HeadPivot") child.visible = false;
            }
          }

          root.updateMatrixWorld(true);
          const headTarget = root.getObjectByName("HeadPivot") || root;
          const headBox = new THREE.Box3().setFromObject(headTarget);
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
          mixer.update(0);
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
        } else {
          isModelReady = true;
          if (peekPose) {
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
          }
          renderer.render(scene, camera);
          if (needsLoop()) {
            startLoop();
          }
        }

        setIsLoaded(true);
      };

    const onGltfError = (err) => {
      console.error("Gagal memuat model 3D rooster-ai-assistant.glb:", err);
    };

    // Pelacakan kursor global dengan cache bounds (hindari reflow tiap pointermove)
    const bounds = { cx: 0, cy: 0, rx: 220, ry: 220 };
    const updateBounds = () => {
      const rect = container.getBoundingClientRect();
      bounds.cx = rect.left + rect.width / 2;
      bounds.cy = rect.top + rect.height / 2;
      bounds.rx = Math.max(window.innerWidth * 0.42, 220);
      bounds.ry = Math.max(window.innerHeight * 0.42, 220);
    };
    updateBounds();

    const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const needsLoop = () => {
      if (disposed || still || !isModelReady || !isVisible || document.hidden || isScrolling) {
        return false;
      }
      if (!peekPose) return true;
      const now = performance.now();
      return (
        now < pokeUntilRef.current ||
        now < settlingUntil ||
        Math.abs(pointer.targetX - pointer.curX) >= 0.0015 ||
        Math.abs(pointer.targetY - pointer.curY) >= 0.0015
      );
    };

    const applyPeekPose = () => {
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
    };

    const animate = (timestamp) => {
      rafId = 0;
      if (!needsLoop()) {
        if (peekPose && !isScrolling && isModelReady && isVisible && !document.hidden && !disposed) {
          pointer.curX = pointer.targetX;
          pointer.curY = pointer.targetY;
          applyPeekPose();
          renderer.render(scene, camera);
        }
        return;
      }

      const now = performance.now();
      const isPoked = now < pokeUntilRef.current;
      const isActive =
        isPoked ||
        now < settlingUntil ||
        now - lastInteractionRef.current < 2500 ||
        hoverRef.current ||
        moodRef.current !== "idle";
      const minInterval = isActive ? 16 : 33;
      if (lastRenderTime > 0 && timestamp - lastRenderTime < minInterval) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      const dt =
        lastRenderTime > 0
          ? Math.min((timestamp - lastRenderTime) / 1000, 0.05)
          : 0.016;
      lastRenderTime = timestamp;

      // Pilih animasi bawaan GLB sesuai mood / hover / klik
      if (mixer) {
        const m = moodRef.current;
        if (peekPose) {
          // Saat diklik/ditekan, jalankan animasi sayap melambai bawaan GLB (HoverWave)
          if (isPoked && actions.HoverWave) {
            switchAction("HoverWave");
            settlingUntil = Math.max(settlingUntil, pokeUntilRef.current + 360);
          } else if (currentActionName && currentActionName !== "Idle" && actions.Idle) {
            switchAction("Idle");
            settlingUntil = Math.max(settlingUntil, now + 340);
          }
          if (isPoked || now < settlingUntil) {
            mixer.update(reduceMotion ? 0 : dt);
          }
        } else {
          if (m === "thinking" && actions.Talk) {
            switchAction("Talk");
          } else if ((isPoked || hoverRef.current || m === "happy") && actions.HoverWave) {
            switchAction("HoverWave");
          } else if (actions.Idle) {
            switchAction("Idle");
          }
          mixer.update(reduceMotion ? 0 : dt);
        }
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
        applyPeekPose();
      } else if (!reduceMotion) {
        const floatY = Math.sin(now * 0.0024) * 0.045;
        const hopY = Math.sin(pokeSpinRef.current * Math.PI) * 0.16;
        pivotGroup.position.y = floatY + hopY;
        pivotGroup.rotation.y = pointer.curX * 0.52;
        pivotGroup.rotation.x = pointer.curY * 0.24;
      }

      renderer.render(scene, camera);

      if (needsLoop()) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (!rafId && needsLoop()) {
        lastRenderTime = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    wakeLoopRef.current = startLoop;

    const onPointerMove = (e) => {
      if (reduceMotion) return;
      lastInteractionRef.current = performance.now();
      pointer.targetX = Math.max(-1, Math.min(1, (e.clientX - bounds.cx) / bounds.rx));
      pointer.targetY = Math.max(-1, Math.min(1, (e.clientY - bounds.cy) / bounds.ry));
      if (!isScrolling && needsLoop()) {
        startLoop();
      }
    };

    const onScrollBounds = () => {
      isScrolling = true;
      stopLoop();
      if (!boundsRafId) {
        boundsRafId = requestAnimationFrame(() => {
          boundsRafId = 0;
          updateBounds();
        });
      }
      if (scrollIdleTimer) window.clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        scrollIdleTimer = 0;
        isScrolling = false;
        if (needsLoop()) startLoop();
      }, 130);
    };

    const onPointerLeaveWindow = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      if (!isScrolling && needsLoop()) {
        startLoop();
      }
    };

    if (!still) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScrollBounds, { passive: true });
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
      updateBounds();
      if (still || (peekPose && isModelReady && !rafId)) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible && !document.hidden && !isScrolling && needsLoop()) {
        startLoop();
      } else {
        stopLoop();
      }
    });

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible && !isScrolling && needsLoop()) {
        startLoop();
      }
    };

    if (!still) {
      intersectionObserver.observe(container);
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    loadOptimizedGltfTemplate()
      .then((template) => {
        if (disposed) return;
        onGltfLoaded({
          scene: template.scene.clone(true),
          animations: template.animations,
        });
      })
      .catch(onGltfError);

    cleanupScene = () => {
      stopLoop();
      wakeLoopRef.current = null;
      if (boundsRafId) cancelAnimationFrame(boundsRafId);
      if (scrollIdleTimer) window.clearTimeout(scrollIdleTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (!still) {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("scroll", onScrollBounds);
        window.removeEventListener("blur", onPointerLeaveWindow);
        document.removeEventListener("mouseleave", onPointerLeaveWindow);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }

      if (mixer) mixer.stopAllAction();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    };

    if (still) {
      initScene();
    } else {
      initRafId = requestAnimationFrame(initScene);
    }

    return () => {
      disposed = true;
      if (initRafId) cancelAnimationFrame(initRafId);
      cleanupScene?.();
    };
  }, [headOnly, halfBody, peekPose, still, cacheKey]);

  const handleClick = () => {
    if (!interactivePoke) return;
    const now = performance.now();
    pokeUntilRef.current = now + 2200;
    lastInteractionRef.current = now;
    pokeSpinRef.current = 1;
    wakeLoopRef.current?.();
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoverRef.current = true;
        wakeLoopRef.current?.();
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        wakeLoopRef.current?.();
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
