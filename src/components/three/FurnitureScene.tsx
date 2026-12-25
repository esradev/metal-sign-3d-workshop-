import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { useViewportBreakpoint } from '@/src/hooks/useViewportBreakpoint';
import { useTranslation } from '@/src/i18n/useTranslation';
import {
  computeEnvironmentSceneBounds,
  offsetBoundsM,
} from '@/src/lib/environment/roomMath';
import {
  computeChairPlacements,
  computeHumanPlacement,
  computeSceneFramingBounds,
} from '@/src/lib/scale/smartPlacement';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CameraController } from './CameraController';
import { ChairScaleModels } from './ChairScaleModels';
import { DimensionGuides3D } from './DimensionGuides3D';
import { FurnitureGenerator } from './FurnitureGenerator';
import { HumanScaleModel } from './HumanScaleModel';
import { StudioEnvironment } from './StudioEnvironment';
import { InteriorObjects3D } from './environment/InteriorObjects3D';
import { RoomArchitecture3D } from './environment/RoomArchitecture3D';
import { RoomClearanceGuides3D } from './environment/RoomClearanceGuides3D';
import { RoomLighting } from './environment/RoomLighting';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function ScreenshotBridge() {
  const { gl, scene, camera } = useThree();
  const setCaptureScreenshotFn = useConfiguratorStore((s) => s.setCaptureScreenshotFn);

  useEffect(() => {
    const capture = () => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    };
    setCaptureScreenshotFn(capture);
    return () => setCaptureScreenshotFn(null);
  }, [gl, scene, camera, setCaptureScreenshotFn]);

  return null;
}

export function FurnitureScene() {
  const [contextLost, setContextLost] = useState(false);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const { isMobile, isTablet, isTouchDevice } = useViewportBreakpoint();
  const isCompactViewport = isMobile || isTablet || isTouchDevice;

  const config = useConfiguratorStore((s) => s.config);
  const environment = useConfiguratorStore((s) => s.environment);
  const selectedEnvObjectId = useConfiguratorStore((s) => s.selectedEnvObjectId);
  const selectEnvironmentObject = useConfiguratorStore((s) => s.selectEnvironmentObject);

  const studioTheme = useConfiguratorStore((s) => s.studioTheme);
  const showGrid = useConfiguratorStore((s) => s.showGrid);
  const showFloor = useConfiguratorStore((s) => s.showFloor);
  const showShadows = useConfiguratorStore((s) => s.showShadows);
  const showDimensions = useConfiguratorStore((s) => s.showDimensions);
  const unit = useConfiguratorStore((s) => s.unit);

  const showHuman = useConfiguratorStore((s) => s.showHuman);
  const humanModel = useConfiguratorStore((s) => s.humanModel);
  const humanPose = useConfiguratorStore((s) => s.humanPose);
  const humanHeightCm = useConfiguratorStore((s) => s.humanHeightCm);
  const humanPositionPreset = useConfiguratorStore((s) => s.humanPositionPreset);
  const humanOffset = useConfiguratorStore((s) => s.humanOffset);
  const humanRotationDeg = useConfiguratorStore((s) => s.humanRotationDeg);

  const showChairs = useConfiguratorStore((s) => s.showChairs);
  const chairType = useConfiguratorStore((s) => s.chairType);
  const chairCount = useConfiguratorStore((s) => s.chairCount);
  const chairOffset = useConfiguratorStore((s) => s.chairOffset);
  const chairRotationDeg = useConfiguratorStore((s) => s.chairRotationDeg);

  const showHumanHeight = useConfiguratorStore((s) => s.showHumanHeight);
  const showFurnitureMeasurements = useConfiguratorStore(
    (s) => s.showFurnitureMeasurements
  );
  const showErgonomicGuides = useConfiguratorStore((s) => s.showErgonomicGuides);
  const cameraFramingMode = useConfiguratorStore((s) => s.cameraFramingMode);

  const cameraPreset = useConfiguratorStore((s) => s.cameraPreset);
  const cameraTriggerId = useConfiguratorStore((s) => s.cameraTriggerId);
  const presetTransitionKey = useConfiguratorStore((s) => s.presetTransitionKey);
  const projectionMode = useConfiguratorStore((s) => s.projectionMode);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const dismissTouchHint = useConfiguratorStore((s) => s.dismissTouchHint);

  const { t } = useTranslation();

  // Compute independent chair & human placements from furniture bounds (never mutating furniture)
  const chairPlacements = useMemo(
    () =>
      showChairs
        ? computeChairPlacements(
            config,
            chairType,
            chairCount,
            chairOffset,
            chairRotationDeg
          )
        : [],
    [showChairs, config, chairType, chairCount, chairOffset, chairRotationDeg]
  );

  const humanPlacement = useMemo(
    () =>
      computeHumanPlacement(
        config,
        humanPose,
        humanPositionPreset,
        humanOffset,
        humanRotationDeg,
        showChairs,
        chairType,
        chairPlacements
      ),
    [
      config,
      humanPose,
      humanPositionPreset,
      humanOffset,
      humanRotationDeg,
      showChairs,
      chairType,
      chairPlacements,
    ]
  );

  const placementXM = environment.enabled
    ? environment.furniturePlacement.xMm / 1000
    : 0;
  const placementZM = environment.enabled
    ? environment.furniturePlacement.zMm / 1000
    : 0;
  const placementRotY = environment.enabled
    ? (environment.furniturePlacement.rotationYDeg * Math.PI) / 180
    : 0;

  const furnitureBounds = useMemo(() => {
    const localBounds = computeSceneFramingBounds(config, {
      includeHuman: false,
      humanHeightCm,
      humanPose,
      humanPlacement,
      includeChairs: false,
      chairType,
      chairPlacements: [],
    });
    return offsetBoundsM(localBounds, placementXM, placementZM);
  }, [
    config,
    humanHeightCm,
    humanPose,
    humanPlacement,
    chairType,
    placementXM,
    placementZM,
  ]);

  const sceneBounds = useMemo(() => {
    if (environment.enabled) {
      return computeEnvironmentSceneBounds(environment);
    }
    return computeSceneFramingBounds(config, {
      includeHuman: showHuman,
      humanHeightCm,
      humanPose,
      humanPlacement,
      includeChairs: showChairs,
      chairType,
      chairPlacements,
    });
  }, [
    environment,
    config,
    showHuman,
    humanHeightCm,
    humanPose,
    humanPlacement,
    showChairs,
    chairType,
    chairPlacements,
  ]);

  const activeShadows = showShadows && !isSoftwareGl;

  if (contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-workspace)] text-[var(--text-secondary)] p-6 text-center">
        <p className="text-sm font-medium text-[var(--text-primary)] mb-2">
          {t.viewport.contextInterrupted}
        </p>
        <p className="text-xs max-w-md mb-4">
          {t.viewport.contextSuspended}
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="px-4 py-2 text-xs font-medium bg-[var(--accent)] text-[var(--accent-contrast)] rounded hover:bg-[var(--accent-hover)] transition-colors"
        >
          {t.viewport.restoreScene}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative touch-none select-none">
      <Canvas
        shadows={activeShadows}
        dpr={isSoftwareGl ? 1 : isCompactViewport ? [1, 1.5] : [1, 2]}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onPointerMissed={() => {
          setSelectedPart(null);
          selectEnvironmentObject(null);
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        {/* Studio Default vs 3D Room & Store Environment */}
        {environment.enabled ? (
          <>
            <RoomLighting
              environment={environment}
              showShadows={showShadows}
              isSoftwareGl={isSoftwareGl}
              isMobile={isCompactViewport}
            />
            <RoomArchitecture3D
              environment={environment}
              showShadows={showShadows}
              isSoftwareGl={isSoftwareGl}
              globalShowGrid={showGrid}
            />
            <InteriorObjects3D
              objects={environment.objects}
              ceilingHeightMm={environment.dimensions.ceilingHeightMm}
              selectedObjectId={selectedEnvObjectId}
              onSelectObject={selectEnvironmentObject}
              castShadow={activeShadows}
              receiveShadow={activeShadows}
            />
            <RoomClearanceGuides3D
              furniture={config}
              environment={environment}
              unit={unit}
            />
          </>
        ) : (
          <StudioEnvironment
            theme={studioTheme}
            showGrid={showGrid}
            showFloor={showFloor}
            showShadows={showShadows}
            isSoftwareGl={isSoftwareGl}
            isMobile={isCompactViewport}
          />
        )}

        <CameraController
          preset={cameraPreset}
          triggerId={cameraTriggerId}
          presetTransitionKey={presetTransitionKey}
          projectionMode={projectionMode}
          framingMode={cameraFramingMode}
          furnitureBounds={furnitureBounds}
          sceneBounds={sceneBounds}
          isMobile={isCompactViewport}
          onUserInteract={dismissTouchHint}
        />

        {/* World Placement Group for Configured Furniture + Scale References (keeps FurnitureConfig exact & unaltered) */}
        <group
          position={[placementXM, 0, placementZM]}
          rotation={[0, placementRotY, 0]}
          name="furniture-world-placement"
        >
          {/* Independent Procedural Furniture */}
          <FurnitureGenerator isSoftwareGl={isSoftwareGl} />

          {/* Independent Scale Reference Human (only mounted when enabled) */}
          {showHuman && (
            <HumanScaleModel
              modelId={humanModel}
              pose={humanPose}
              heightCm={humanHeightCm}
              placement={humanPlacement}
              castShadow={activeShadows}
            />
          )}

          {/* Independent Scale Reference Chairs (only mounted when enabled) */}
          {showChairs && chairPlacements.length > 0 && (
            <ChairScaleModels
              chairType={chairType}
              placements={chairPlacements}
              castShadow={activeShadows}
            />
          )}

          {/* Scale Reference & Ergonomic Measurement Guides */}
          <DimensionGuides3D
            config={config}
            unit={unit}
            visible={showDimensions}
            showFurnitureMeasurements={showFurnitureMeasurements}
            showHumanHeight={showHumanHeight}
            showErgonomicGuides={showErgonomicGuides}
            showHuman={showHuman}
            humanHeightCm={humanHeightCm}
            humanPose={humanPose}
            humanPlacement={humanPlacement}
            showChairs={showChairs}
            chairType={chairType}
            chairPlacements={chairPlacements}
          />
        </group>

        <ScreenshotBridge />
      </Canvas>
    </div>
  );
}
