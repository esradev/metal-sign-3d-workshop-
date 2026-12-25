import { ThreeEvent } from '@react-three/fiber';
import { EnvironmentObjectInstance } from '@/src/types/environment';

interface InteriorObjects3DProps {
  objects: EnvironmentObjectInstance[];
  ceilingHeightMm: number;
  selectedObjectId: string | null;
  onSelectObject: (id: string | null) => void;
  castShadow: boolean;
  receiveShadow: boolean;
}

function OfficeChairProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      {/* 5-star caster legs */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.055, 0.14]} rotation={[0.14, 0, 0]} castShadow={castShadow}>
              <boxGeometry args={[0.032, 0.024, 0.28]} />
              <meshStandardMaterial color="#25282D" roughness={0.35} metalness={0.82} />
            </mesh>
            <mesh position={[0, 0.022, 0.27]}>
              <cylinderGeometry args={[0.022, 0.022, 0.022, 10]} />
              <meshStandardMaterial color="#181A1D" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.24, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.026, 0.028, 0.36, 12]} />
        <meshStandardMaterial color="#2A2D32" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.45, 0.01]} castShadow={castShadow}>
        <boxGeometry args={[0.48, 0.065, 0.46]} />
        <meshStandardMaterial color={color} roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.76, -0.2]} rotation={[-0.1, 0, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.44, 0.52, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.78} metalness={0.05} />
      </mesh>
      {[-0.26, 0.26].map((ax, i) => (
        <group key={i} position={[ax, 0.56, 0]}>
          <mesh position={[0, -0.05, 0]} castShadow={castShadow}>
            <boxGeometry args={[0.025, 0.14, 0.03]} />
            <meshStandardMaterial color="#25282D" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.03, 0.02]} castShadow={castShadow}>
            <boxGeometry args={[0.045, 0.022, 0.26]} />
            <meshStandardMaterial color="#1E2125" roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SofaProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      {/* Plinth legs */}
      {[
        [-0.86, 0.06, -0.34],
        [0.86, 0.06, -0.34],
        [-0.86, 0.06, 0.34],
        [0.86, 0.06, 0.34],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow={castShadow}>
          <cylinderGeometry args={[0.024, 0.018, 0.12, 10]} />
          <meshStandardMaterial color="#23262A" roughness={0.35} metalness={0.78} />
        </mesh>
      ))}
      {/* Base frame */}
      <mesh position={[0, 0.18, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.92, 0.14, 0.86]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0.04} />
      </mesh>
      {/* Seat cushions */}
      {[-0.56, 0, 0.56].map((cx, i) => (
        <mesh key={i} position={[cx, 0.32, 0.04]} castShadow={castShadow}>
          <boxGeometry args={[0.54, 0.14, 0.72]} />
          <meshStandardMaterial color={color} roughness={0.88} metalness={0.02} />
        </mesh>
      ))}
      {/* Backrest & cushions */}
      <mesh position={[0, 0.54, -0.34]} castShadow={castShadow}>
        <boxGeometry args={[1.92, 0.58, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.86} metalness={0.03} />
      </mesh>
      {/* Armrests */}
      {[-0.89, 0.89].map((ax, i) => (
        <mesh key={i} position={[ax, 0.42, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.14, 0.38, 0.86]} />
          <meshStandardMaterial color={color} roughness={0.86} metalness={0.03} />
        </mesh>
      ))}
    </group>
  );
}

function CoffeeTableProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      {[
        [-0.44, 0.19, -0.24],
        [0.44, 0.19, -0.24],
        [-0.44, 0.19, 0.24],
        [0.44, 0.19, 0.24],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow={castShadow}>
          <cylinderGeometry args={[0.018, 0.014, 0.38, 10]} />
          <meshStandardMaterial color="#23262A" roughness={0.35} metalness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.4, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.08, 0.042, 0.64]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.08} />
      </mesh>
      {/* Art book & ceramic tray */}
      <mesh position={[-0.18, 0.435, 0.04]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.26, 0.028, 0.2]} />
        <meshStandardMaterial color="#E6E1D8" roughness={0.7} />
      </mesh>
      <mesh position={[0.22, 0.432, -0.05]}>
        <cylinderGeometry args={[0.11, 0.1, 0.02, 18]} />
        <meshStandardMaterial color="#C8A878" roughness={0.32} metalness={0.55} />
      </mesh>
    </group>
  );
}

function ShelfProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      {/* Vertical uprights */}
      {[-0.58, 0.58].map((x, i) =>
        [-0.16, 0.16].map((z, j) => (
          <mesh key={`${i}-${j}`} position={[x, 0.95, z]} castShadow={castShadow}>
            <boxGeometry args={[0.032, 1.9, 0.032]} />
            <meshStandardMaterial color="#23262A" roughness={0.4} metalness={0.78} />
          </mesh>
        ))
      )}
      {/* Shelves */}
      {[0.12, 0.56, 1.0, 1.44, 1.88].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, 0]} castShadow={castShadow}>
          <boxGeometry args={[1.18, 0.028, 0.35]} />
          <meshStandardMaterial color={color} roughness={0.55} metalness={0.08} />
        </mesh>
      ))}
      {/* Decor books & boxes */}
      <mesh position={[-0.3, 0.68, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.22, 0.22, 0.18]} />
        <meshStandardMaterial color="#D4CFC5" roughness={0.7} />
      </mesh>
      <mesh position={[0.24, 1.13, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.28, 0.24, 0.2]} />
        <meshStandardMaterial color="#585E66" roughness={0.75} />
      </mesh>
      <mesh position={[-0.22, 1.56, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.07, 0.055, 0.21, 14]} />
        <meshStandardMaterial color="#C9B290" roughness={0.45} />
      </mesh>
    </group>
  );
}

function CabinetProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.05, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.52, 0.1, 0.42]} />
        <meshStandardMaterial color="#1F2227" roughness={0.45} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.43, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.6, 0.66, 0.46]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.14} />
      </mesh>
      <mesh position={[0, 0.775, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.62, 0.028, 0.48]} />
        <meshStandardMaterial color="#C8C4BC" roughness={0.34} metalness={0.18} />
      </mesh>
      {/* Door vertical seams & pulls */}
      {[-0.4, 0, 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0.43, 0.232]}>
          <boxGeometry args={[0.008, 0.62, 0.008]} />
          <meshStandardMaterial color="#1A1C1F" roughness={0.6} />
        </mesh>
      ))}
      {[-0.2, 0.2, -0.6, 0.6].map((x, i) => (
        <mesh key={i} position={[x, 0.56, 0.242]}>
          <boxGeometry args={[0.022, 0.14, 0.016]} />
          <meshStandardMaterial color="#C8A878" roughness={0.28} metalness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function DisplayStandProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.52, 0.06, 0.52]} />
        <meshStandardMaterial color="#23262A" roughness={0.42} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.48, 0.96, 0.48]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.08} />
      </mesh>
      {/* Sculptural centerpiece */}
      <mesh position={[0, 1.15, 0]} castShadow={castShadow}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color="#C8A267" roughness={0.24} metalness={0.88} />
      </mesh>
    </group>
  );
}

function RetailShelvingProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      {/* Backboard */}
      <mesh position={[0, 1.15, -0.18]} castShadow={castShadow}>
        <boxGeometry args={[1.45, 2.3, 0.04]} />
        <meshStandardMaterial color="#ECEAE5" roughness={0.72} />
      </mesh>
      {/* Uprights */}
      {[-0.7, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 1.15, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.04, 2.3, 0.4]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.78} />
        </mesh>
      ))}
      {/* Base drawer console */}
      <mesh position={[0, 0.22, 0.02]} castShadow={castShadow}>
        <boxGeometry args={[1.38, 0.44, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.46} metalness={0.45} />
      </mesh>
      {/* Display shelves + merchandise blocks */}
      {[0.96, 1.56, 2.12].map((sy, idx) => (
        <group key={idx} position={[0, sy, 0.02]}>
          <mesh castShadow={castShadow}>
            <boxGeometry args={[1.38, 0.028, 0.36]} />
            <meshStandardMaterial color={color} roughness={0.42} metalness={0.55} />
          </mesh>
          <mesh position={[-0.35, 0.11, 0]} castShadow={castShadow}>
            <boxGeometry args={[0.26, 0.18, 0.22]} />
            <meshStandardMaterial color="#D9D3C7" roughness={0.65} />
          </mesh>
          <mesh position={[0.28, 0.14, 0]} castShadow={castShadow}>
            <cylinderGeometry args={[0.08, 0.08, 0.24, 14]} />
            <meshStandardMaterial color="#B89458" roughness={0.32} metalness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PlantProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  const leafAngles = [0, 0.85, 1.7, 2.55, 3.4, 4.25, 5.1, 0.4, 1.35, 2.25, 3.15, 4.05];
  return (
    <group>
      {/* Textured ceramic planter */}
      <mesh position={[0, 0.22, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.22, 0.17, 0.44, 20]} />
        <meshStandardMaterial color="#DCD7CE" roughness={0.72} metalness={0.04} />
      </mesh>
      {/* Dark soil */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 16]} />
        <meshStandardMaterial color="#2D231C" roughness={0.95} />
      </mesh>
      {/* Main trunks */}
      <mesh position={[0, 0.72, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.022, 0.032, 0.62, 8]} />
        <meshStandardMaterial color="#594433" roughness={0.85} />
      </mesh>
      {/* Botanical leaf canopy */}
      {leafAngles.map((ang, i) => {
        const tierY = 0.72 + (i % 4) * 0.17;
        const tilt = 0.48 + (i % 3) * 0.22;
        const reach = 0.16 + (i % 3) * 0.06;
        return (
          <group key={i} position={[0, tierY, 0]} rotation={[0, ang, 0]}>
            <mesh position={[reach, 0.05, 0]} rotation={[0, 0, -tilt]} castShadow={castShadow}>
              <sphereGeometry args={[0.13, 10, 8]} />
              <meshStandardMaterial color={color} roughness={0.62} metalness={0.04} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function DecorObjectProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.48, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.18, 0.21, 0.96, 20]} />
        <meshStandardMaterial color="#DED8CE" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow={castShadow}>
        <torusGeometry args={[0.14, 0.026, 12, 28]} />
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.86} />
      </mesh>
      <mesh position={[0, 0.99, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.14, 0.04, 0.08]} />
        <meshStandardMaterial color="#25282D" roughness={0.4} metalness={0.7} />
      </mesh>
    </group>
  );
}

function PendantLightProp({
  color,
  ceilingHeightM,
}: {
  color: string;
  ceilingHeightM: number;
}) {
  const fixtureY = Math.max(1.85, ceilingHeightM - 0.82);
  const cordLen = Math.max(0.25, ceilingHeightM - fixtureY);
  return (
    <group>
      {/* Ceiling canopy */}
      <mesh position={[0, ceilingHeightM - 0.015, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.78} />
      </mesh>
      {/* Suspension cable */}
      <mesh position={[0, fixtureY + cordLen / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, cordLen, 8]} />
        <meshStandardMaterial color="#1E2024" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Pendant shade ring / dome */}
      <mesh position={[0, fixtureY, 0]}>
        <cylinderGeometry args={[0.18, 0.34, 0.16, 24]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.82} />
      </mesh>
      {/* Warm diffuser */}
      <mesh position={[0, fixtureY - 0.06, 0]}>
        <sphereGeometry args={[0.09, 14, 12]} />
        <meshStandardMaterial
          color="#FFF7E6"
          emissive="#FFE1B0"
          emissiveIntensity={1.9}
        />
      </mesh>
    </group>
  );
}

function FloorLampProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.02, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.18, 0.19, 0.04, 20]} />
        <meshStandardMaterial color={color} roughness={0.36} metalness={0.78} />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.016, 0.018, 1.62, 10]} />
        <meshStandardMaterial color={color} roughness={0.36} metalness={0.78} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.18, 0.24, 0.28, 22]} />
        <meshStandardMaterial
          color="#F3ECE1"
          emissive="#FFE2B3"
          emissiveIntensity={0.45}
          roughness={0.75}
        />
      </mesh>
    </group>
  );
}

function WallLightProp({ color }: { color: string }) {
  return (
    <group position={[0, 1.85, 0]}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.12, 0.28, 0.03]} />
        <meshStandardMaterial color={color} roughness={0.34} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.02, 0.04]}>
        <cylinderGeometry args={[0.065, 0.085, 0.2, 16]} />
        <meshStandardMaterial
          color="#FFF3DB"
          emissive="#FFDCA3"
          emissiveIntensity={1.3}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

function RugProp({ color, receiveShadow }: { color: string; receiveShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.005, 0]} receiveShadow={receiveShadow}>
        <boxGeometry args={[2.5, 0.01, 1.75]} />
        <meshStandardMaterial color={color} roughness={0.94} metalness={0.01} />
      </mesh>
      <mesh position={[0, 0.0065, 0]} receiveShadow={receiveShadow}>
        <boxGeometry args={[2.28, 0.01, 1.54]} />
        <meshStandardMaterial color="#D9D3C7" roughness={0.94} metalness={0.01} />
      </mesh>
    </group>
  );
}

function ReceptionAccessoryProp({ color, castShadow }: { color: string; castShadow: boolean }) {
  // Placed at desk/counter top height (0.76m) for realistic reception monitor & card tray
  return (
    <group position={[0, 0.76, 0]}>
      {/* Base plate */}
      <mesh position={[0, 0.012, -0.04]} castShadow={castShadow}>
        <boxGeometry args={[0.38, 0.016, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.8} />
      </mesh>
      {/* Stand neck */}
      <mesh position={[0, 0.14, -0.08]} castShadow={castShadow}>
        <boxGeometry args={[0.04, 0.24, 0.03]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.8} />
      </mesh>
      {/* Sleek wide monitor */}
      <mesh position={[0, 0.28, -0.05]} rotation={[-0.08, 0, 0]} castShadow={castShadow}>
        <boxGeometry args={[0.56, 0.32, 0.022]} />
        <meshStandardMaterial color="#16181C" roughness={0.28} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.28, -0.038]} rotation={[-0.08, 0, 0]}>
        <planeGeometry args={[0.52, 0.29]} />
        <meshStandardMaterial
          color="#243547"
          emissive="#1B2A3A"
          emissiveIntensity={0.45}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

export function InteriorObjects3D({
  objects,
  ceilingHeightMm,
  selectedObjectId,
  onSelectObject,
  castShadow,
  receiveShadow,
}: InteriorObjects3DProps) {
  const ceilingHeightM = ceilingHeightMm / 1000;

  return (
    <group name="interior-objects-3d">
      {objects.map((item) => {
        if (!item.visible) return null;
        const selected = item.id === selectedObjectId;
        const color = item.color ?? '#88837B';

        const handleClick = (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelectObject(item.id);
        };

        return (
          <group
            key={item.id}
            position={[item.xMm / 1000, 0, item.zMm / 1000]}
            rotation={[0, (item.rotationYDeg * Math.PI) / 180, 0]}
            scale={[item.scale, item.scale, item.scale]}
            onClick={handleClick}
            name={`interior-obj-${item.type}-${item.id}`}
          >
            {selected && (
              <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.42, 0.48, 32]} />
                <meshBasicMaterial color="#D9A66C" side={2} />
              </mesh>
            )}

            {item.type === 'office-chair' && (
              <OfficeChairProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'sofa' && <SofaProp color={color} castShadow={castShadow} />}
            {item.type === 'coffee-table' && (
              <CoffeeTableProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'shelf' && <ShelfProp color={color} castShadow={castShadow} />}
            {item.type === 'cabinet' && (
              <CabinetProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'display-stand' && (
              <DisplayStandProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'retail-shelving' && (
              <RetailShelvingProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'plant' && <PlantProp color={color} castShadow={castShadow} />}
            {item.type === 'decor-object' && (
              <DecorObjectProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'pendant-light' && (
              <PendantLightProp color={color} ceilingHeightM={ceilingHeightM} />
            )}
            {item.type === 'floor-lamp' && (
              <FloorLampProp color={color} castShadow={castShadow} />
            )}
            {item.type === 'wall-light' && <WallLightProp color={color} />}
            {item.type === 'rug' && (
              <RugProp color={color} receiveShadow={receiveShadow} />
            )}
            {item.type === 'reception-accessory' && (
              <ReceptionAccessoryProp color={color} castShadow={castShadow} />
            )}
          </group>
        );
      })}
    </group>
  );
}
