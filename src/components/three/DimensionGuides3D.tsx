import { Line } from '@react-three/drei';
import { SceneHtmlLabel } from './SceneHtmlLabel';
import { useTranslation } from '@/src/i18n/useTranslation';
import {
  CHAIR_SPECS,
  ChairPlacement,
  HumanPlacement,
  getFurnitureEnvelopeM,
} from '@/src/lib/scale/smartPlacement';
import { formatCmValue } from '@/src/lib/units';
import {
  ChairTypeId,
  DimensionUnit,
  HumanPose,
} from '@/src/types/configurator';
import { FurnitureConfig } from '@/src/types/furniture';

interface DimensionGuides3DProps {
  config: FurnitureConfig;
  unit: DimensionUnit;
  visible: boolean;
  showFurnitureMeasurements: boolean;
  showHumanHeight: boolean;
  showErgonomicGuides: boolean;
  showHuman: boolean;
  humanHeightCm: number;
  humanPose: HumanPose;
  humanPlacement: HumanPlacement;
  showChairs: boolean;
  chairType: ChairTypeId;
  chairPlacements: ChairPlacement[];
}

export function DimensionGuides3D({
  config,
  unit,
  visible,
  showFurnitureMeasurements,
  showHumanHeight,
  showErgonomicGuides,
  showHuman,
  humanHeightCm,
  humanPose,
  humanPlacement,
  showChairs,
  chairType,
  chairPlacements,
}: DimensionGuides3DProps) {
  const { t } = useTranslation();

  if (!visible) return null;

  const fmt = (cm: number) => formatCmValue(cm, unit, t.units);

  const { dimensions } = config;
  const env = getFurnitureEnvelopeM(config);
  const W = dimensions.width / 100;
  const H = dimensions.height / 100;
  const D = dimensions.depth / 100;

  const lineColor = '#D9A66C';
  const subColor = '#7C8490';
  const humanColor = '#60A5FA';
  const chairColor = '#34D399';
  const ergoColor = '#A78BFA';

  const yFloor = 0.014;
  const frontZ = env.maxZ + 0.24;
  const rightX = env.maxX + 0.26;
  const leftX = env.minX - 0.24;

  // Human vertical guide coordinates
  const humanTotalHeightCm =
    humanPose === 'seated'
      ? Math.round(humanPlacement.seatHeightM * 100 + humanHeightCm * 0.52)
      : Math.round(humanHeightCm);
  const humanSeatedBodyCm = Math.round(humanHeightCm * 0.52);
  const humanGuideTopM = humanTotalHeightCm / 100;
  const humanGuideX = humanPlacement.position[0] + 0.34;
  const humanGuideZ = humanPlacement.position[2];

  // Primary chair seat-height guide coordinates
  const chairSpec = CHAIR_SPECS[chairType];
  const firstChair = chairPlacements[0];

  // Ergonomic reference height appropriate for the furniture category (informational only)
  const isStandingCounter =
    config.category === 'reception-desk' ||
    config.category === 'office-counter' ||
    config.category === 'retail-counter';
  const isLowTable =
    config.category === 'polygonal-table' &&
    (config.geometry.tableBaseStyle === 'central-prism' ||
      config.geometry.tableBaseStyle === 'hexa-column');

  const ergoRefCm = isStandingCounter ? 108 : isLowTable ? 45 : 75;
  const ergoRefLabel = isStandingCounter
    ? t.scalePanel.ergoStandingCounter
    : isLowTable
    ? t.scalePanel.ergoCoffeeTable
    : t.scalePanel.ergoDeskTable;

  return (
    <group name="dimension-guides-3d">
      {/* Furniture Overall Width, Height, Depth, & Countertop Height */}
      {showFurnitureMeasurements && (
        <group name="furniture-dimension-lines">
          {/* Overall Width Line (Front Floor) */}
          <Line
            points={[
              [-W / 2, yFloor, frontZ],
              [W / 2, yFloor, frontZ],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <Line
            points={[
              [-W / 2, yFloor, frontZ - 0.06],
              [-W / 2, yFloor, frontZ + 0.06],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <Line
            points={[
              [W / 2, yFloor, frontZ - 0.06],
              [W / 2, yFloor, frontZ + 0.06],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <SceneHtmlLabel
            position={[0, yFloor + 0.02, frontZ]}
            center
            distanceFactor={6}
            className="pointer-events-none select-none bg-[#111315]/90 border border-[#D9A66C]/50 px-2 py-0.5 text-[11px] font-mono-tabular text-[#F5F5F5] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${t.viewport.dimW} `}
            ltrValue={fmt(dimensions.width)}
          />

          {/* Overall Height Line (Right Edge) */}
          <Line
            points={[
              [rightX, 0, D / 2],
              [rightX, H, D / 2],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <Line
            points={[
              [rightX - 0.05, 0, D / 2],
              [rightX + 0.05, 0, D / 2],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <Line
            points={[
              [rightX - 0.05, H, D / 2],
              [rightX + 0.05, H, D / 2],
            ]}
            color={lineColor}
            lineWidth={1.4}
          />
          <SceneHtmlLabel
            position={[rightX + 0.1, H * 0.5, D / 2]}
            center
            distanceFactor={6}
            className="pointer-events-none select-none bg-[#111315]/90 border border-[#D9A66C]/50 px-2 py-0.5 text-[11px] font-mono-tabular text-[#F5F5F5] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${t.viewport.dimH} `}
            ltrValue={fmt(dimensions.height)}
          />

          {/* Overall Depth Line (Left Floor) */}
          <Line
            points={[
              [leftX, yFloor, -D / 2],
              [leftX, yFloor, D / 2],
            ]}
            color={subColor}
            lineWidth={1.2}
          />
          <Line
            points={[
              [leftX - 0.06, yFloor, -D / 2],
              [leftX + 0.06, yFloor, -D / 2],
            ]}
            color={subColor}
            lineWidth={1.2}
          />
          <Line
            points={[
              [leftX - 0.06, yFloor, D / 2],
              [leftX + 0.06, yFloor, D / 2],
            ]}
            color={subColor}
            lineWidth={1.2}
          />
          <SceneHtmlLabel
            position={[leftX - 0.04, yFloor + 0.02, 0]}
            center
            distanceFactor={6}
            className="pointer-events-none select-none bg-[#111315]/90 border border-[#353A40] px-2 py-0.5 text-[11px] font-mono-tabular text-[#A1A1AA] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${t.viewport.dimD} `}
            ltrValue={fmt(dimensions.depth)}
          />

          {/* Countertop / Worktop Height Callout when risers or staff recess exist */}
          {config.accessories.transactionRiser && config.category !== 'polygonal-table' && (
            <SceneHtmlLabel
              position={[rightX + 0.1, env.heightM, -D / 4]}
              center
              distanceFactor={6.5}
              className="pointer-events-none select-none bg-[#111315]/90 border border-[#D9A66C]/40 px-2 py-0.5 text-[10px] font-mono-tabular text-[#E5E7EB] whitespace-nowrap rounded-sm shadow-sm"
              prefix={`${t.scalePanel.countertopLabel}: `}
              ltrValue={fmt(dimensions.height)}
            />
          )}
        </group>
      )}

      {/* Human Height Scale Reference Line */}
      {showHuman && showHumanHeight && (
        <group name="human-height-guide">
          <Line
            points={[
              [humanGuideX, 0, humanGuideZ],
              [humanGuideX, humanGuideTopM, humanGuideZ],
            ]}
            color={humanColor}
            lineWidth={1.5}
          />
          <Line
            points={[
              [humanGuideX - 0.05, 0, humanGuideZ],
              [humanGuideX + 0.05, 0, humanGuideZ],
            ]}
            color={humanColor}
            lineWidth={1.5}
          />
          <Line
            points={[
              [humanGuideX - 0.05, humanGuideTopM, humanGuideZ],
              [humanGuideX + 0.05, humanGuideTopM, humanGuideZ],
            ]}
            color={humanColor}
            lineWidth={1.5}
          />
          <SceneHtmlLabel
            position={[humanGuideX + 0.08, humanGuideTopM * 0.58, humanGuideZ]}
            center
            distanceFactor={6}
            className="pointer-events-none select-none bg-[#0F172A]/90 border border-[#60A5FA]/60 px-2 py-0.5 text-[11px] font-mono-tabular text-[#E0F2FE] whitespace-nowrap rounded-sm shadow-sm"
            text={
              humanPose === 'seated'
                ? `${t.scalePanel.seatedBadge} ~${fmt(humanSeatedBodyCm)}`
                : `${t.scalePanel.humanBadge} ${fmt(humanTotalHeightCm)}`
            }
          />
        </group>
      )}

      {/* Chair Seat Height Scale Reference */}
      {showChairs && showFurnitureMeasurements && firstChair && (
        <group name="chair-seat-height-guide">
          <Line
            points={[
              [
                firstChair.position[0] - chairSpec.widthM * 0.56,
                0,
                firstChair.position[2],
              ],
              [
                firstChair.position[0] - chairSpec.widthM * 0.56,
                chairSpec.seatHeightM,
                firstChair.position[2],
              ],
            ]}
            color={chairColor}
            lineWidth={1.3}
          />
          <Line
            points={[
              [
                firstChair.position[0] - chairSpec.widthM * 0.56 - 0.04,
                chairSpec.seatHeightM,
                firstChair.position[2],
              ],
              [
                firstChair.position[0] - chairSpec.widthM * 0.56 + 0.04,
                chairSpec.seatHeightM,
                firstChair.position[2],
              ],
            ]}
            color={chairColor}
            lineWidth={1.3}
          />
          <SceneHtmlLabel
            position={[
              firstChair.position[0] - chairSpec.widthM * 0.56 - 0.06,
              chairSpec.seatHeightM,
              firstChair.position[2],
            ]}
            center
            distanceFactor={6.5}
            className="pointer-events-none select-none bg-[#06281E]/90 border border-[#34D399]/60 px-1.5 py-0.5 text-[10px] font-mono-tabular text-[#D1FAE5] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${t.scalePanel.seatLabel}: `}
            ltrValue={fmt(Math.round(chairSpec.seatHeightM * 100))}
          />
        </group>
      )}

      {/* Optional Ergonomic Guidelines (Informational Only — Never Modifies Furniture) */}
      {showErgonomicGuides && (
        <group name="ergonomic-reference-guides">
          <Line
            points={[
              [-W / 2 - 0.35, ergoRefCm / 100, D / 2 + 0.02],
              [W / 2 + 0.35, ergoRefCm / 100, D / 2 + 0.02],
            ]}
            color={ergoColor}
            lineWidth={1.1}
            dashed
            dashSize={0.08}
            gapSize={0.05}
          />
          <SceneHtmlLabel
            position={[-W / 2 - 0.38, ergoRefCm / 100, D / 2 + 0.02]}
            center
            distanceFactor={6.5}
            className="pointer-events-none select-none bg-[#1E1B4B]/90 border border-[#A78BFA]/60 px-2 py-0.5 text-[10px] font-mono-tabular text-[#EDE9FE] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${ergoRefLabel}: `}
            ltrValue={fmt(ergoRefCm)}
          />

          {/* Standard 45 cm Seating Reference Line */}
          <Line
            points={[
              [-W / 2 - 0.35, 0.45, -D / 2 - 0.05],
              [W / 2 + 0.35, 0.45, -D / 2 - 0.05],
            ]}
            color={ergoColor}
            lineWidth={1}
            dashed
            dashSize={0.06}
            gapSize={0.05}
          />
          <SceneHtmlLabel
            position={[W / 2 + 0.38, 0.45, -D / 2 - 0.05]}
            center
            distanceFactor={6.5}
            className="pointer-events-none select-none bg-[#1E1B4B]/90 border border-[#A78BFA]/60 px-2 py-0.5 text-[10px] font-mono-tabular text-[#EDE9FE] whitespace-nowrap rounded-sm shadow-sm"
            prefix={`${t.scalePanel.ergoChairSeat}: `}
            ltrValue={fmt(45)}
          />
        </group>
      )}
    </group>
  );
}
