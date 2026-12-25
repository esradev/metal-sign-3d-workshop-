import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { kelvinToHex } from '@/src/lib/environment/roomMath';
import { EnvironmentConfig } from '@/src/types/environment';

interface RoomLightingProps {
  environment: EnvironmentConfig;
  showShadows: boolean;
  isSoftwareGl: boolean;
  isMobile?: boolean;
}

export function RoomLighting({
  environment,
  showShadows,
  isSoftwareGl,
  isMobile = false,
}: RoomLightingProps) {
  const { gl, scene } = useThree();
  const { lighting, dimensions } = environment;

  // Keep studio PMREM environment reflection so brushed metals stay realistic inside rooms
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      envRT.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  // Apply exposure, background, and subtle architectural depth fog
  useEffect(() => {
    const prevExposure = gl.toneMappingExposure;
    gl.toneMappingExposure = lighting.exposure;
    scene.background = new THREE.Color(lighting.backgroundHex);
    scene.fog = new THREE.FogExp2(lighting.backgroundHex, 0.011);

    return () => {
      gl.toneMappingExposure = prevExposure;
    };
  }, [gl, scene, lighting.exposure, lighting.backgroundHex]);

  const activeShadows = showShadows && !isSoftwareGl;

  // Directional sun position from azimuth + elevation
  const sunPosition = useMemo<[number, number, number]>(() => {
    const az = (lighting.sunAzimuthDeg * Math.PI) / 180;
    const el = (Math.max(8, Math.min(86, lighting.sunElevationDeg)) * Math.PI) / 180;
    const radius = 14;
    const horiz = Math.cos(el) * radius;
    return [Math.sin(az) * horiz, Math.sin(el) * radius, Math.cos(az) * horiz];
  }, [lighting.sunAzimuthDeg, lighting.sunElevationDeg]);

  const mainLightColor = useMemo(
    () => kelvinToHex(lighting.colorTempK),
    [lighting.colorTempK]
  );

  const shadowExtent = useMemo(() => {
    const halfSpan = Math.max(dimensions.widthMm, dimensions.lengthMm) / 2000;
    return Math.max(4.8, halfSpan + 1.4);
  }, [dimensions.widthMm, dimensions.lengthMm]);

  const ceilY = Math.max(2.2, dimensions.ceilingHeightMm / 1000 - 0.16);
  const wM = dimensions.widthMm / 1000;
  const lM = dimensions.lengthMm / 1000;

  return (
    <group name="room-lighting-rig">
      <ambientLight
        intensity={lighting.ambientIntensity * lighting.intensity * 0.65}
        color={mainLightColor}
      />

      <hemisphereLight
        args={[mainLightColor, environment.floor.color, 0.48 * lighting.intensity]}
      />

      {/* Primary Key / Sunlight */}
      <directionalLight
        position={sunPosition}
        intensity={lighting.sunIntensity * lighting.intensity}
        color={mainLightColor}
        castShadow={activeShadows}
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-radius={lighting.shadowSoftness}
        shadow-bias={-0.00035}
        shadow-normalBias={0.025}
        shadow-camera-near={1}
        shadow-camera-far={36}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
      />

      {/* Soft Architectural Bounce Fill */}
      <directionalLight
        position={[-sunPosition[0] * 0.7, Math.max(3, ceilY), -sunPosition[2] * 0.5]}
        intensity={0.45 * lighting.intensity}
        color="#E2EAF4"
      />

      {/* Overhead Interior Fill PointLight */}
      <pointLight
        position={[0, ceilY, 0]}
        intensity={1.35 * lighting.intensity}
        distance={Math.max(wM, lM) * 2.2}
        decay={1.4}
        color={mainLightColor}
      />

      {/* Grounding Contact Shadows on Room Floor */}
      {activeShadows && (
        <ContactShadows
          position={[0, 0.002, 0]}
          opacity={0.34}
          scale={Math.max(wM, lM) + 1.5}
          blur={Math.min(3.2, Math.max(1.4, lighting.shadowSoftness))}
          far={2.2}
          resolution={isMobile ? 256 : 512}
          color="#080A0D"
        />
      )}
    </group>
  );
}
