import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Camera,
  Group,
  OrthographicCamera,
  PerspectiveCamera,
  Vector3,
} from 'three';

const _objPos = new Vector3();
const _camPos = new Vector3();
const _camDir = new Vector3();
const _delta = new Vector3();

const DEFAULT_Z_INDEX_RANGE: [number, number] = [40, 1];
const POSITION_EPS = 0.001;

function projectToScreen(
  obj: Group,
  camera: Camera,
  width: number,
  height: number
): [number, number] {
  _objPos.setFromMatrixPosition(obj.matrixWorld);
  _objPos.project(camera);
  const widthHalf = width / 2;
  const heightHalf = height / 2;
  return [_objPos.x * widthHalf + widthHalf, -(_objPos.y * heightHalf) + heightHalf];
}

function isBehindCamera(obj: Group, camera: Camera): boolean {
  _objPos.setFromMatrixPosition(obj.matrixWorld);
  _camPos.setFromMatrixPosition(camera.matrixWorld);
  _delta.copy(_objPos).sub(_camPos);
  camera.getWorldDirection(_camDir);
  return _delta.angleTo(_camDir) > Math.PI / 2;
}

function computeDistanceScale(obj: Group, camera: Camera): number {
  if (camera instanceof OrthographicCamera) {
    return camera.zoom;
  }
  if (camera instanceof PerspectiveCamera) {
    _objPos.setFromMatrixPosition(obj.matrixWorld);
    _camPos.setFromMatrixPosition(camera.matrixWorld);
    const vFov = (camera.fov * Math.PI) / 180;
    const dist = _objPos.distanceTo(_camPos);
    const scaleFov = 2 * Math.tan(vFov / 2) * dist;
    return scaleFov > 1e-6 ? 1 / scaleFov : 1;
  }
  return 1;
}

function computeZIndex(
  obj: Group,
  camera: Camera,
  zIndexRange: [number, number]
): number | undefined {
  if (camera instanceof PerspectiveCamera || camera instanceof OrthographicCamera) {
    _objPos.setFromMatrixPosition(obj.matrixWorld);
    _camPos.setFromMatrixPosition(camera.matrixWorld);
    const dist = _objPos.distanceTo(_camPos);
    const span = camera.far - camera.near;
    if (span === 0) return zIndexRange[0];
    const slope = (zIndexRange[1] - zIndexRange[0]) / span;
    const intercept = zIndexRange[1] - slope * camera.far;
    return Math.round(slope * dist + intercept);
  }
  return undefined;
}

export interface SceneHtmlLabelProps {
  position: [number, number, number];
  center?: boolean;
  distanceFactor?: number;
  className?: string;
  prefix?: string;
  ltrValue?: string;
  text?: string;
  zIndexRange?: [number, number];
}

/**
 * Lightweight, React-19-safe 3D-anchored HTML label overlay.
 * Renders directly into the canvas container DOM without creating a nested
 * ReactDOM root, avoiding synchronous root unmount errors during R3F/React commits.
 */
export function SceneHtmlLabel({
  position,
  center = true,
  distanceFactor,
  className = '',
  prefix,
  ltrValue,
  text,
  zIndexRange = DEFAULT_Z_INDEX_RANGE,
}: SceneHtmlLabelProps) {
  const { gl, camera, scene, size, events } = useThree();
  const groupRef = useRef<Group>(null);
  const outerElRef = useRef<HTMLDivElement | null>(null);
  const innerElRef = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<[number, number]>([Number.NaN, Number.NaN]);
  const lastZoomRef = useRef<number>(Number.NaN);
  const lastScaleRef = useRef<number>(Number.NaN);
  const lastVisibleRef = useRef<boolean | null>(null);

  const zMax = zIndexRange[0];
  const zMin = zIndexRange[1];

  const syncDomTransform = (force = false) => {
    const group = groupRef.current;
    const outerEl = outerElRef.current;
    if (!group || !outerEl) return;

    camera.updateMatrixWorld();
    group.updateWorldMatrix(true, false);

    const vec = projectToScreen(group, camera, size.width, size.height);
    const scale =
      distanceFactor === undefined
        ? 1
        : computeDistanceScale(group, camera) * distanceFactor;
    const visible = !isBehindCamera(group, camera);

    const changed =
      force ||
      lastVisibleRef.current !== visible ||
      Math.abs(lastZoomRef.current - camera.zoom) > POSITION_EPS ||
      Math.abs(lastScaleRef.current - scale) > POSITION_EPS ||
      Math.abs(lastPosRef.current[0] - vec[0]) > POSITION_EPS ||
      Math.abs(lastPosRef.current[1] - vec[1]) > POSITION_EPS;

    if (!changed) return;

    if (lastVisibleRef.current !== visible) {
      outerEl.style.display = visible ? 'block' : 'none';
      lastVisibleRef.current = visible;
    }

    const zIndex = computeZIndex(group, camera, [zMax, zMin]);
    if (zIndex !== undefined) {
      outerEl.style.zIndex = `${zIndex}`;
    }

    outerEl.style.transform = `translate3d(${vec[0]}px, ${vec[1]}px, 0) scale(${scale})`;
    lastPosRef.current = vec;
    lastZoomRef.current = camera.zoom;
    lastScaleRef.current = scale;
  };

  useLayoutEffect(() => {
    const target =
      (events.connected as HTMLElement | null) ||
      (gl.domElement.parentNode as HTMLElement | null);
    if (!target) return;

    const outerEl = document.createElement('div');
    outerEl.style.position = 'absolute';
    outerEl.style.top = '0';
    outerEl.style.left = '0';
    outerEl.style.transformOrigin = '0 0';
    outerEl.style.pointerEvents = 'none';

    const innerEl = document.createElement('div');
    outerEl.appendChild(innerEl);

    outerElRef.current = outerEl;
    innerElRef.current = innerEl;
    lastPosRef.current = [Number.NaN, Number.NaN];
    lastZoomRef.current = Number.NaN;
    lastScaleRef.current = Number.NaN;
    lastVisibleRef.current = null;

    target.appendChild(outerEl);
    scene.updateMatrixWorld();

    return () => {
      outerElRef.current = null;
      innerElRef.current = null;
      if (outerEl.parentNode) {
        outerEl.parentNode.removeChild(outerEl);
      }
    };
  }, [events.connected, gl.domElement, scene]);

  useLayoutEffect(() => {
    const innerEl = innerElRef.current;
    if (!innerEl) return;

    innerEl.style.position = 'absolute';
    innerEl.style.transform = center ? 'translate3d(-50%, -50%, 0)' : 'none';
    innerEl.className = className;

    const nodes: Node[] = [];
    if (text !== undefined) {
      nodes.push(document.createTextNode(text));
    } else {
      if (prefix) {
        nodes.push(document.createTextNode(prefix));
      }
      if (ltrValue !== undefined) {
        const span = document.createElement('span');
        span.className = 'dir-ltr';
        span.textContent = ltrValue;
        nodes.push(span);
      }
    }
    innerEl.replaceChildren(...nodes);
  }, [center, className, prefix, ltrValue, text]);

  useLayoutEffect(() => {
    syncDomTransform(true);
  });

  useFrame(() => {
    syncDomTransform(false);
  });

  return <group ref={groupRef} position={position} />;
}
