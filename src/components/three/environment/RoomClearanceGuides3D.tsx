import { Line } from '@react-three/drei';
import { SceneHtmlLabel } from '../SceneHtmlLabel';
import { checkFurnitureRoomFit } from '@/src/lib/environment/roomMath';
import { formatCmValue } from '@/src/lib/units';
import { useTranslation } from '@/src/i18n/useTranslation';
import { DimensionUnit } from '@/src/types/configurator';
import { EnvironmentConfig } from '@/src/types/environment';
import { FurnitureConfig } from '@/src/types/furniture';

interface RoomClearanceGuides3DProps {
  furniture: FurnitureConfig;
  environment: EnvironmentConfig;
  unit: DimensionUnit;
}

export function RoomClearanceGuides3D({
  furniture,
  environment,
  unit,
}: RoomClearanceGuides3DProps) {
  const { t } = useTranslation();

  if (!environment.enabled || !environment.furniturePlacement.showRoomGuides) {
    return null;
  }

  const fit = checkFurnitureRoomFit(furniture, environment);
  const { widthMm, lengthMm } = environment.dimensions;
  const { xMm, zMm } = environment.furniturePlacement;

  const halfRoomW = widthMm / 2000;
  const halfRoomL = lengthMm / 2000;
  const furnLeft = (xMm - fit.footprintWidthMm / 2) / 1000;
  const furnRight = (xMm + fit.footprintWidthMm / 2) / 1000;
  const furnBack = (zMm - fit.footprintDepthMm / 2) / 1000;
  const furnFront = (zMm + fit.footprintDepthMm / 2) / 1000;
  const cx = xMm / 1000;
  const cz = zMm / 1000;
  const y = 0.018;

  const fmtMm = (mm: number) => formatCmValue(mm / 10, unit, t.units);

  const segments: Array<{
    key: string;
    p1: [number, number, number];
    p2: [number, number, number];
    labelPos: [number, number, number];
    mm: number;
  }> = [
    {
      key: 'left',
      p1: [-halfRoomW, y, cz],
      p2: [furnLeft, y, cz],
      labelPos: [(-halfRoomW + furnLeft) / 2, y + 0.03, cz],
      mm: fit.clearancesMm.left,
    },
    {
      key: 'right',
      p1: [furnRight, y, cz],
      p2: [halfRoomW, y, cz],
      labelPos: [(furnRight + halfRoomW) / 2, y + 0.03, cz],
      mm: fit.clearancesMm.right,
    },
    {
      key: 'back',
      p1: [cx, y, -halfRoomL],
      p2: [cx, y, furnBack],
      labelPos: [cx, y + 0.03, (-halfRoomL + furnBack) / 2],
      mm: fit.clearancesMm.back,
    },
    {
      key: 'front',
      p1: [cx, y, furnFront],
      p2: [cx, y, halfRoomL],
      labelPos: [cx, y + 0.03, (furnFront + halfRoomL) / 2],
      mm: fit.clearancesMm.front,
    },
  ];

  return (
    <group name="room-clearance-guides-3d">
      {segments.map((seg) => {
        const isNegative = seg.mm < 0;
        const color = isNegative ? '#EF4444' : '#38BDF8';
        return (
          <group key={seg.key}>
            <Line
              points={[seg.p1, seg.p2]}
              color={color}
              lineWidth={1.5}
              dashed
              dashSize={0.12}
              gapSize={0.07}
            />
            <SceneHtmlLabel
              position={seg.labelPos}
              center
              distanceFactor={8}
              className={`pointer-events-none select-none px-1.5 py-0.5 text-[10px] font-mono-tabular whitespace-nowrap rounded-sm shadow-sm border ${
                isNegative
                  ? 'bg-red-950/90 border-red-400/70 text-red-100'
                  : 'bg-[#0C1929]/90 border-sky-400/60 text-sky-100'
              }`}
              ltrValue={fmtMm(seg.mm)}
            />
          </group>
        );
      })}
    </group>
  );
}
