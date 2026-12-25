import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useThree } from '@react-three/fiber';
import {
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SceneBoundsM } from '@/src/lib/scale/smartPlacement';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  CameraFramingMode,
  CameraPreset,
  ProjectionMode,
} from '@/src/types/configurator';

interface CameraControllerProps {
  preset: CameraPreset;
  triggerId: number;
  presetTransitionKey: number;
  projectionMode: ProjectionMode;
  framingMode: CameraFramingMode;
  furnitureBounds: SceneBoundsM;
  sceneBounds: SceneBoundsM;
  isMobile?: boolean;
  onUserInteract?: () => void;
}

export function CameraController({
  preset,
  triggerId,
  presetTransitionKey,
  projectionMode,
  framingMode,
  furnitureBounds,
  sceneBounds,
  isMobile = false,
  onUserInteract,
}: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const perspRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orthoRef = useRef<THREE.OrthographicCamera | null>(null);
  const activeTweenRef = useRef<gsap.core.Tween[]>([]);
  const isDraggingBranding = useConfiguratorStore((s) => s.isDraggingBranding);
  const { camera, size } = useThree();

  const stopActiveTweens = () => {
    activeTweenRef.current.forEach((tw) => tw.kill());
    activeTweenRef.current = [];
  };

  // Smooth GSAP camera framing when preset, triggerId, or framingMode changes
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const activeBounds = framingMode === 'scene' ? sceneBounds : furnitureBounds;
    const span = Math.max(1.1, activeBounds.span);
    const aspect = size.width / Math.max(1, size.height);
    const portraitFactor =
      aspect < 1 ? Math.min(1.85, 1.08 / Math.max(0.55, aspect)) : 1;
    const dist = Math.max(1.35, span * 1.42 * portraitFactor);
    const targetX = activeBounds.centerX;
    const targetY = activeBounds.centerY;
    const targetZ = activeBounds.centerZ;

    const targetPos = new THREE.Vector3(targetX, targetY, targetZ);
    const camPos = new THREE.Vector3();

    switch (preset) {
      case 'front':
        camPos.set(targetX, targetY + 0.14, targetZ + dist * 1.05);
        break;
      case 'side':
        camPos.set(targetX + dist * 1.05, targetY + 0.16, targetZ + 0.08);
        break;
      case 'top':
        camPos.set(targetX + 0.01, Math.max(targetY + 2, dist * 1.25), targetZ + 0.35);
        break;
      case 'detail':
        camPos.set(
          targetX + (activeBounds.maxX - activeBounds.minX) * 0.35,
          targetY + 0.25,
          targetZ + dist * 0.68
        );
        break;
      case 'three-quarter':
        camPos.set(
          targetX + dist * 0.72,
          targetY + dist * 0.36,
          targetZ + dist * 0.78
        );
        break;
      case 'room-overview': {
        const roomSpan = Math.max(2.5, sceneBounds.span);
        const overviewDist = Math.max(2.6, roomSpan * 1.28 * portraitFactor);
        targetPos.set(sceneBounds.centerX, sceneBounds.centerY * 0.85, sceneBounds.centerZ);
        camPos.set(
          sceneBounds.centerX + overviewDist * 0.52,
          Math.max(sceneBounds.maxY * 0.78, overviewDist * 0.44),
          sceneBounds.centerZ + overviewDist * 0.92
        );
        break;
      }
      case 'perspective':
      default:
        camPos.set(
          targetX + dist * 0.56,
          targetY + dist * 0.32,
          targetZ + dist * 0.86
        );
        break;
    }

    stopActiveTweens();

    const tw1 = gsap.to(camera.position, {
      x: camPos.x,
      y: camPos.y,
      z: camPos.z,
      duration: 0.72,
      ease: 'power3.out',
      onUpdate: () => {
        controls.update();
      },
    });

    const tw2 = gsap.to(controls.target, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 0.72,
      ease: 'power3.out',
      onUpdate: () => {
        controls.update();
      },
    });

    activeTweenRef.current = [tw1, tw2];

    if (projectionMode === 'orthographic' && orthoRef.current) {
      const minDim = Math.min(size.width, size.height);
      const orthoSpan = preset === 'room-overview' ? sceneBounds.span : span;
      const targetZoom = Math.max(28, Math.min(340, (minDim * 0.54) / orthoSpan));
      const tw3 = gsap.to(orthoRef.current, {
        zoom: targetZoom,
        duration: 0.6,
        ease: 'power3.out',
        onUpdate: () => {
          orthoRef.current?.updateProjectionMatrix();
        },
      });
      activeTweenRef.current.push(tw3);
    }

    return () => {
      stopActiveTweens();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, triggerId, presetTransitionKey, projectionMode, framingMode]);

  const initialSpan = Math.max(furnitureBounds.maxX - furnitureBounds.minX, 2.2);
  const orthoZoom = Math.max(
    48,
    Math.min(320, (Math.min(size.width, size.height) * 0.52) / initialSpan)
  );
  const maxOrbitDist = Math.max(16, sceneBounds.span * 2.5);

  return (
    <>
      {projectionMode === 'perspective' ? (
        <PerspectiveCamera
          ref={perspRef}
          makeDefault
          fov={isMobile ? 44 : 40}
          near={0.05}
          far={120}
          position={[2.4, 1.55, 3.2]}
        />
      ) : (
        <OrthographicCamera
          ref={orthoRef}
          makeDefault
          zoom={orthoZoom}
          near={-30}
          far={120}
          position={[2.4, 1.55, 3.2]}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={!isDraggingBranding}
        enableDamping
        dampingFactor={0.08}
        enablePan
        rotateSpeed={isMobile ? 0.76 : 1}
        zoomSpeed={isMobile ? 0.88 : 1}
        minDistance={0.65}
        maxDistance={maxOrbitDist}
        maxPolarAngle={Math.PI / 2 - 0.02}
        minPolarAngle={0.06}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
        target={[0, 0.5, 0]}
        onStart={() => {
          stopActiveTweens();
          onUserInteract?.();
        }}
      />
    </>
  );
}
