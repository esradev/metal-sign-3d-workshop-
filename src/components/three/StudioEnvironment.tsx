import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ContactShadows, Grid } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { StudioTheme } from '@/src/types/configurator';

interface StudioEnvironmentProps {
  theme: StudioTheme;
  showGrid: boolean;
  showFloor: boolean;
  showShadows: boolean;
  isSoftwareGl: boolean;
  isMobile?: boolean;
}

export function StudioEnvironment({
  theme,
  showGrid,
  showFloor,
  showShadows,
  isSoftwareGl,
  isMobile = false,
}: StudioEnvironmentProps) {
  const { gl, scene } = useThree();

  // Neutral procedural studio softbox reflections (RoomEnvironment) for physically accurate metals & stone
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

  const isDark = theme === 'dark-gallery';
  const bgColor = isDark ? '#14171A' : '#25221F';
  const floorColor = isDark ? '#171A1E' : '#2B2724';
  const activeShadows = showShadows && !isSoftwareGl;

  useEffect(() => {
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.032);
  }, [scene, bgColor]);

  return (
    <group>
      {/* Balanced Neutral Skylight + Ground Bounce */}
      <hemisphereLight
        args={[isDark ? '#EEF2F6' : '#FAF6F0', isDark ? '#191C20' : '#262320', 0.65]}
      />

      {/* Crisp Studio Key Light (5600K soft daylight to preserve true material color fidelity) */}
      <directionalLight
        position={[3.8, 5.8, 4.6]}
        intensity={isDark ? 2.05 : 2.2}
        color={isDark ? '#FFFDF8' : '#FFF9F2'}
        castShadow={activeShadows}
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />

      {/* Soft Cool Architectural Fill Light */}
      <directionalLight
        position={[-4.5, 3.2, 2.8]}
        intensity={0.85}
        color="#DCE6F2"
      />

      {/* Clean Rim / Backlight to catch bevels and brushed anisotropic highlights */}
      <directionalLight
        position={[-1.5, 4.2, -4.5]}
        intensity={1.2}
        color="#F8F3EB"
      />

      {/* Matte Studio Floor */}
      {showFloor && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.001, 0]}
          receiveShadow={activeShadows}
        >
          <circleGeometry args={[18, 64]} />
          <meshStandardMaterial
            color={floorColor}
            roughness={isDark ? 0.82 : 0.74}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* Soft Contact Grounding Shadow */}
      {activeShadows && (
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={isDark ? 0.56 : 0.44}
          scale={10}
          blur={2.1}
          far={2.4}
          resolution={isMobile ? 256 : 512}
          color="#050608"
        />
      )}

      {/* Architectural Reference Grid */}
      {showGrid && (
        <Grid
          position={[0, 0.002, 0]}
          args={[16, 16]}
          cellSize={0.25}
          cellThickness={0.55}
          cellColor={isDark ? '#262B31' : '#3C3630'}
          sectionSize={1.0}
          sectionThickness={1.0}
          sectionColor={isDark ? '#383F48' : '#524940'}
          fadeDistance={11}
          fadeStrength={1.6}
          infiniteGrid
        />
      )}
    </group>
  );
}
