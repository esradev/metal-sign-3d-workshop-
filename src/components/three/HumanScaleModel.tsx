import { useMemo } from 'react';
import {
  HUMAN_PROFILES,
  getHumanGeometryKit,
  getHumanMaterialKit,
} from '@/src/lib/scale/humanModelBuilder';
import { HumanPlacement } from '@/src/lib/scale/smartPlacement';
import { HumanModelId, HumanPose } from '@/src/types/configurator';

interface HumanScaleModelProps {
  modelId: HumanModelId;
  pose: HumanPose;
  heightCm: number;
  placement: HumanPlacement;
  castShadow: boolean;
}

export function HumanScaleModel({
  modelId,
  pose,
  heightCm,
  placement,
  castShadow,
}: HumanScaleModelProps) {
  const kit = useMemo(() => getHumanGeometryKit(modelId), [modelId]);
  const mats = useMemo(() => getHumanMaterialKit(modelId), [modelId]);
  const profile = HUMAN_PROFILES[modelId];

  // Uniform scale factor relative to canonical 1.75 m anthropometric rig
  const targetStatureM = Math.max(1.4, Math.min(2.15, heightCm / 100));
  const rigTopUnscaled = kit.hipY + kit.torsoLen + kit.neckLen + kit.headH * 0.92;
  const s = targetStatureM / rigTopUnscaled;

  // Compute seated kinematics in local unscaled rig space so feet ground cleanly at y = 0
  const seatedKinematics = useMemo(() => {
    if (pose !== 'seated') return null;

    const localSeatY = placement.seatHeightM / s;
    const pelvisCenterY = localSeatY + profile.thighRadius * 0.85;
    const hipZ = -0.05;

    // Ideal vertical shin when seat height is comfortable (~45 cm)
    const maxVerticalKneeY = kit.shoeH + kit.shinLen;
    let kneeY = pelvisCenterY - 0.015;
    let thighPitch = 0;

    if (kneeY > maxVerticalKneeY) {
      // Taller counter/bar stool: thigh angles downward slightly toward knee
      const dy = Math.min(kit.thighLen * 0.72, kneeY - maxVerticalKneeY + 0.06);
      kneeY = pelvisCenterY - dy;
      thighPitch = Math.asin(Math.min(0.95, dy / kit.thighLen));
    }

    const kneeZ = hipZ + Math.cos(thighPitch) * kit.thighLen;
    const ankleY = Math.max(kit.shoeH, kneeY - kit.shinLen);
    const shinAngle = Math.asin(
      Math.max(-0.35, Math.min(0.35, (kneeY - ankleY) / kit.shinLen))
    );
    const footY = Math.max(0, ankleY - kit.shoeH);

    return {
      pelvisY: pelvisCenterY,
      hipZ,
      thighAngleX: -(Math.PI / 2 - thighPitch),
      kneeY,
      kneeZ,
      shinAngleX: shinAngle * 0.15,
      footY,
      footZ: kneeZ + 0.02,
    };
  }, [pose, placement.seatHeightM, s, profile.thighRadius, kit]);

  const isSil = profile.isSilhouette;

  return (
    <group
      name="scale-reference-human"
      position={placement.position}
      rotation={[0, placement.rotationY, 0]}
    >
      <group scale={[s, s, s]}>
        {pose === 'standing' ? (
          <group name="standing-human-rig">
            {/* Grounded Shoes (soles flush at y = 0) */}
            {[-kit.hipOffsetX, kit.hipOffsetX].map((lx, idx) => (
              <group key={idx} position={[lx, 0, 0.02]}>
                <mesh
                  geometry={kit.shoeGeo}
                  material={mats.shoeMat}
                  castShadow={castShadow}
                  receiveShadow
                />
                {/* Shin / Calf */}
                <mesh
                  position={[0, kit.shoeH + kit.shinLen, -0.02]}
                  geometry={kit.calfGeo}
                  material={mats.bottomMat}
                  castShadow={castShadow}
                  receiveShadow
                />
                {/* Knee Joint */}
                <mesh
                  position={[0, kit.shoeH + kit.shinLen, -0.02]}
                  scale={[profile.calfRadius * 1.06, profile.calfRadius * 1.06, profile.calfRadius * 1.06]}
                  geometry={kit.jointSphereGeo}
                  material={mats.bottomMat}
                  castShadow={castShadow}
                />
                {/* Thigh */}
                <mesh
                  position={[0, kit.hipY, -0.02]}
                  geometry={kit.thighGeo}
                  material={mats.bottomMat}
                  castShadow={castShadow}
                  receiveShadow
                />
              </group>
            ))}

            {/* Pelvis & Torso */}
            <group position={[0, kit.hipY - 0.02, -0.02]}>
              <mesh
                position={[0, 0.03, 0]}
                geometry={kit.pelvisCapGeo}
                material={mats.bottomMat}
                castShadow={castShadow}
                receiveShadow
              />
              <mesh
                geometry={kit.torsoGeo}
                material={mats.topMat}
                castShadow={castShadow}
                receiveShadow
              />

              {/* Neck & Head */}
              <group position={[0, kit.torsoLen - 0.01, 0.004]}>
                <mesh
                  position={[0, kit.neckLen * 0.5, 0]}
                  geometry={kit.neckGeo}
                  material={mats.skinMat}
                  castShadow={castShadow}
                />
                <group position={[0, kit.neckLen - 0.008, 0.008]}>
                  <mesh
                    geometry={kit.headGeo}
                    material={mats.skinMat}
                    castShadow={castShadow}
                    receiveShadow
                  />
                  {!isSil && (
                    <mesh
                      position={[0, profile.headRadiusY * 1.04, -0.008]}
                      rotation={[-0.18, 0, 0]}
                      geometry={kit.hairCapGeo}
                      material={mats.hairMat}
                      castShadow={castShadow}
                    />
                  )}
                </group>
              </group>

              {/* Left & Right Arms (relaxed natural stance) */}
              {([-1, 1] as const).map((side) => (
                <group
                  key={side}
                  position={[side * kit.shoulderOffsetX, kit.torsoLen - 0.048, -0.004]}
                  rotation={[0.04, 0, side * 0.075]}
                >
                  <mesh
                    scale={[profile.upperArmRadius * 1.02, profile.upperArmRadius * 1.02, profile.upperArmRadius * 1.02]}
                    geometry={kit.jointSphereGeo}
                    material={mats.topMat}
                    castShadow={castShadow}
                  />
                  <mesh
                    geometry={kit.upperArmGeo}
                    material={mats.topMat}
                    castShadow={castShadow}
                    receiveShadow
                  />
                  <group
                    position={[0, -kit.upperArmLen, 0]}
                    rotation={[-0.16, 0, -side * 0.04]}
                  >
                    <mesh
                      scale={[profile.forearmRadius * 1.04, profile.forearmRadius * 1.04, profile.forearmRadius * 1.04]}
                      geometry={kit.jointSphereGeo}
                      material={mats.skinMat}
                      castShadow={castShadow}
                    />
                    <mesh
                      geometry={kit.forearmGeo}
                      material={isSil ? mats.topMat : mats.skinMat}
                      castShadow={castShadow}
                      receiveShadow
                    />
                    <mesh
                      position={[0, -kit.forearmLen - 0.045, 0.008]}
                      geometry={kit.handGeo}
                      material={mats.skinMat}
                      castShadow={castShadow}
                    />
                  </group>
                </group>
              ))}
            </group>
          </group>
        ) : (
          seatedKinematics && (
            <group name="seated-human-rig">
              {/* Seated Thighs, Knees, Shins, and Feet */}
              {[-kit.hipOffsetX, kit.hipOffsetX].map((lx, idx) => (
                <group key={idx} position={[lx, 0, 0]}>
                  {/* Hip joint & Thigh extending forward */}
                  <group
                    position={[0, seatedKinematics.pelvisY, seatedKinematics.hipZ]}
                    rotation={[seatedKinematics.thighAngleX, 0, 0]}
                  >
                    <mesh
                      scale={[profile.thighRadius * 0.98, profile.thighRadius * 0.98, profile.thighRadius * 0.98]}
                      geometry={kit.jointSphereGeo}
                      material={mats.bottomMat}
                      castShadow={castShadow}
                    />
                    <mesh
                      geometry={kit.thighGeo}
                      material={mats.bottomMat}
                      castShadow={castShadow}
                      receiveShadow
                    />
                  </group>

                  {/* Knee & Vertical Shin */}
                  <group
                    position={[0, seatedKinematics.kneeY, seatedKinematics.kneeZ]}
                    rotation={[seatedKinematics.shinAngleX, 0, 0]}
                  >
                    <mesh
                      scale={[profile.calfRadius * 1.12, profile.calfRadius * 1.12, profile.calfRadius * 1.12]}
                      geometry={kit.jointSphereGeo}
                      material={mats.bottomMat}
                      castShadow={castShadow}
                    />
                    <mesh
                      geometry={kit.calfGeo}
                      material={mats.bottomMat}
                      castShadow={castShadow}
                      receiveShadow
                    />
                  </group>

                  {/* Grounded Shoe */}
                  <mesh
                    position={[0, seatedKinematics.footY, seatedKinematics.footZ]}
                    geometry={kit.shoeGeo}
                    material={mats.shoeMat}
                    castShadow={castShadow}
                    receiveShadow
                  />
                </group>
              ))}

              {/* Seated Pelvis & Upright Torso */}
              <group
                position={[0, seatedKinematics.pelvisY - 0.03, seatedKinematics.hipZ]}
                rotation={[-0.06, 0, 0]}
              >
                <mesh
                  position={[0, 0.03, 0]}
                  geometry={kit.pelvisCapGeo}
                  material={mats.bottomMat}
                  castShadow={castShadow}
                  receiveShadow
                />
                <mesh
                  geometry={kit.torsoGeo}
                  material={mats.topMat}
                  castShadow={castShadow}
                  receiveShadow
                />

                {/* Neck & Head */}
                <group position={[0, kit.torsoLen - 0.01, 0.008]} rotation={[0.05, 0, 0]}>
                  <mesh
                    position={[0, kit.neckLen * 0.5, 0]}
                    geometry={kit.neckGeo}
                    material={mats.skinMat}
                    castShadow={castShadow}
                  />
                  <group position={[0, kit.neckLen - 0.008, 0.008]}>
                    <mesh
                      geometry={kit.headGeo}
                      material={mats.skinMat}
                      castShadow={castShadow}
                      receiveShadow
                    />
                    {!isSil && (
                      <mesh
                        position={[0, profile.headRadiusY * 1.04, -0.008]}
                        rotation={[-0.18, 0, 0]}
                        geometry={kit.hairCapGeo}
                        material={mats.hairMat}
                        castShadow={castShadow}
                      />
                    )}
                  </group>
                </group>

                {/* Seated Arms resting comfortably forward */}
                {([-1, 1] as const).map((side) => (
                  <group
                    key={side}
                    position={[side * kit.shoulderOffsetX, kit.torsoLen - 0.048, -0.004]}
                    rotation={[-0.18, 0, side * 0.06]}
                  >
                    <mesh
                      scale={[profile.upperArmRadius * 1.02, profile.upperArmRadius * 1.02, profile.upperArmRadius * 1.02]}
                      geometry={kit.jointSphereGeo}
                      material={mats.topMat}
                      castShadow={castShadow}
                    />
                    <mesh
                      geometry={kit.upperArmGeo}
                      material={mats.topMat}
                      castShadow={castShadow}
                      receiveShadow
                    />
                    <group
                      position={[0, -kit.upperArmLen, 0]}
                      rotation={[-1.18, side * 0.12, 0]}
                    >
                      <mesh
                        scale={[profile.forearmRadius * 1.04, profile.forearmRadius * 1.04, profile.forearmRadius * 1.04]}
                        geometry={kit.jointSphereGeo}
                        material={mats.skinMat}
                        castShadow={castShadow}
                      />
                      <mesh
                        geometry={kit.forearmGeo}
                        material={isSil ? mats.topMat : mats.skinMat}
                        castShadow={castShadow}
                        receiveShadow
                      />
                      <mesh
                        position={[0, -kit.forearmLen - 0.042, 0.006]}
                        geometry={kit.handGeo}
                        material={mats.skinMat}
                        castShadow={castShadow}
                      />
                    </group>
                  </group>
                ))}
              </group>
            </group>
          )
        )}
      </group>
    </group>
  );
}
