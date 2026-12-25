import { Armchair, Expand, Focus, RotateCcw, Ruler, Sparkles, User } from 'lucide-react';
import { NumberInput } from '@/src/components/ui/NumberInput';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  ChairTypeId,
  DimensionUnit,
  HumanModelId,
  HumanPose,
  HumanPositionPreset,
} from '@/src/types/configurator';

const HUMAN_MODELS: HumanModelId[] = [
  'standing-male',
  'standing-female',
  'seated-adult',
  'standing-silhouette',
  'seated-silhouette',
];

const HUMAN_POSITIONS: HumanPositionPreset[] = [
  'front-left',
  'front-center',
  'front-right',
  'left-side',
  'right-side',
  'behind',
];

const CHAIR_TYPES: ChairTypeId[] = [
  'modern-office-chair',
  'minimalist-visitor-chair',
  'executive-office-chair',
  'bar-stool',
  'dining-chair',
  'modern-counter-stool',
];

function ScaleSwitch({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-1 lg:py-0.5">
      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-11 h-6 lg:w-9 lg:h-5 rounded-full transition-colors p-0.5 shrink-0 ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`block w-5 h-5 lg:w-4 lg:h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
            checked
              ? 'ltr:translate-x-5 rtl:-translate-x-5 lg:ltr:translate-x-4 lg:rtl:-translate-x-4'
              : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}

function GroupHeader({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
      <span className="text-[var(--accent)]">{icon}</span>
      <span>{title}</span>
    </div>
  );
}

export function ScaleEnvironmentPanel() {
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

  const showDimensions = useConfiguratorStore((s) => s.showDimensions);
  const showHumanHeight = useConfiguratorStore((s) => s.showHumanHeight);
  const showFurnitureMeasurements = useConfiguratorStore(
    (s) => s.showFurnitureMeasurements
  );
  const showErgonomicGuides = useConfiguratorStore((s) => s.showErgonomicGuides);
  const unit = useConfiguratorStore((s) => s.unit);

  const showGrid = useConfiguratorStore((s) => s.showGrid);
  const showFloor = useConfiguratorStore((s) => s.showFloor);
  const showShadows = useConfiguratorStore((s) => s.showShadows);
  const cameraFramingMode = useConfiguratorStore((s) => s.cameraFramingMode);

  const setShowHuman = useConfiguratorStore((s) => s.setShowHuman);
  const setHumanModel = useConfiguratorStore((s) => s.setHumanModel);
  const setHumanPose = useConfiguratorStore((s) => s.setHumanPose);
  const setHumanHeightCm = useConfiguratorStore((s) => s.setHumanHeightCm);
  const setHumanPositionPreset = useConfiguratorStore(
    (s) => s.setHumanPositionPreset
  );
  const setHumanOffset = useConfiguratorStore((s) => s.setHumanOffset);
  const setHumanRotationDeg = useConfiguratorStore((s) => s.setHumanRotationDeg);
  const resetHumanPlacement = useConfiguratorStore((s) => s.resetHumanPlacement);

  const setShowChairs = useConfiguratorStore((s) => s.setShowChairs);
  const setChairType = useConfiguratorStore((s) => s.setChairType);
  const setChairCount = useConfiguratorStore((s) => s.setChairCount);
  const setChairOffset = useConfiguratorStore((s) => s.setChairOffset);
  const setChairRotationDeg = useConfiguratorStore((s) => s.setChairRotationDeg);
  const resetChairPlacement = useConfiguratorStore((s) => s.resetChairPlacement);

  const toggleDimensions = useConfiguratorStore((s) => s.toggleDimensions);
  const setShowHumanHeight = useConfiguratorStore((s) => s.setShowHumanHeight);
  const setShowFurnitureMeasurements = useConfiguratorStore(
    (s) => s.setShowFurnitureMeasurements
  );
  const setShowErgonomicGuides = useConfiguratorStore(
    (s) => s.setShowErgonomicGuides
  );
  const setUnit = useConfiguratorStore((s) => s.setUnit);
  const toggleGrid = useConfiguratorStore((s) => s.toggleGrid);
  const setShowFloor = useConfiguratorStore((s) => s.setShowFloor);
  const setShowShadows = useConfiguratorStore((s) => s.setShowShadows);
  const fitEntireScene = useConfiguratorStore((s) => s.fitEntireScene);
  const focusFurnitureOnly = useConfiguratorStore((s) => s.focusFurnitureOnly);

  const { t } = useTranslation();

  const fmtCm = (cm: number) => formatCmValue(cm, unit, t.units);

  return (
    <div className="space-y-4">
      {/* GROUP 1: Human Reference */}
      <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-3">
        <GroupHeader icon={<User className="w-3.5 h-3.5" />} title={t.scalePanel.groupHuman} />

        <ScaleSwitch
          label={t.scalePanel.showHuman}
          checked={showHuman}
          onToggle={() => setShowHuman(!showHuman)}
        />

        {showHuman && (
          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--text-secondary)]">
                {t.scalePanel.humanModel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 lg:gap-1">
                {HUMAN_MODELS.map((id) => {
                  const active = humanModel === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setHumanModel(id)}
                      className={`px-3 py-2 lg:px-2.5 lg:py-1.5 text-[11px] font-medium rounded border text-start transition-colors ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.scalePanel.humanModels[id]}
                    </button>
                  );
                })}
              </div>
            </div>

            <SegmentedControl<HumanPose>
              label={t.scalePanel.pose}
              value={humanPose}
              options={[
                { value: 'standing', label: t.scalePanel.poses.standing },
                { value: 'seated', label: t.scalePanel.poses.seated },
              ]}
              onChange={setHumanPose}
            />

            <div className="space-y-1">
              <Slider
                label={t.scalePanel.height}
                value={humanHeightCm}
                min={145}
                max={205}
                step={1}
                displayValue={fmtCm(humanHeightCm)}
                onChange={setHumanHeightCm}
              />
              {humanPose === 'seated' && (
                <p className="text-[10px] text-[var(--text-secondary)]">
                  {t.scalePanel.seatedApproxNote}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--text-secondary)]">
                {t.scalePanel.position}
              </span>
              <div className="grid grid-cols-3 gap-1">
                {HUMAN_POSITIONS.map((pos) => {
                  const active = humanPositionPreset === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setHumanPositionPreset(pos)}
                      className={`py-1.5 px-1 text-[10px] font-medium rounded border transition-colors truncate ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.scalePanel.positions[pos]}
                    </button>
                  );
                })}
              </div>
            </div>

            <Slider
              label={t.scalePanel.offsetX}
              value={Math.round(humanOffset.x * 100)}
              min={-180}
              max={180}
              step={5}
              displayValue={fmtCm(Math.round(humanOffset.x * 100))}
              onChange={(cm) => setHumanOffset({ ...humanOffset, x: cm / 100 })}
            />

            <Slider
              label={t.scalePanel.offsetZ}
              value={Math.round(humanOffset.z * 100)}
              min={-180}
              max={180}
              step={5}
              displayValue={fmtCm(Math.round(humanOffset.z * 100))}
              onChange={(cm) => setHumanOffset({ ...humanOffset, z: cm / 100 })}
            />

            <Slider
              label={t.scalePanel.rotation}
              value={humanRotationDeg}
              min={-180}
              max={180}
              step={5}
              unit={t.units.deg}
              onChange={setHumanRotationDeg}
            />

            <button
              type="button"
              onClick={resetHumanPlacement}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              {t.scalePanel.resetHuman}
            </button>
          </div>
        )}
      </div>

      {/* GROUP 2: Chairs */}
      <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-3">
        <GroupHeader icon={<Armchair className="w-3.5 h-3.5" />} title={t.scalePanel.groupChairs} />

        <ScaleSwitch
          label={t.scalePanel.showChairs}
          checked={showChairs}
          onToggle={() => setShowChairs(!showChairs)}
        />

        {showChairs && (
          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--text-secondary)]">
                {t.scalePanel.chairType}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 lg:gap-1">
                {CHAIR_TYPES.map((typeId) => {
                  const active = chairType === typeId;
                  return (
                    <button
                      key={typeId}
                      type="button"
                      onClick={() => setChairType(typeId)}
                      className={`px-3 py-2 lg:px-2.5 lg:py-1.5 text-[11px] font-medium rounded border text-start transition-colors ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.scalePanel.chairTypes[typeId]}
                    </button>
                  );
                })}
              </div>
            </div>

            <NumberInput
              label={t.scalePanel.chairCount}
              value={chairCount}
              min={1}
              max={10}
              step={1}
              onChange={setChairCount}
            />

            <Slider
              label={t.scalePanel.chairOffsetX}
              value={Math.round(chairOffset.x * 100)}
              min={-150}
              max={150}
              step={5}
              displayValue={fmtCm(Math.round(chairOffset.x * 100))}
              onChange={(cm) => setChairOffset({ ...chairOffset, x: cm / 100 })}
            />

            <Slider
              label={t.scalePanel.chairOffsetZ}
              value={Math.round(chairOffset.z * 100)}
              min={-150}
              max={150}
              step={5}
              displayValue={fmtCm(Math.round(chairOffset.z * 100))}
              onChange={(cm) => setChairOffset({ ...chairOffset, z: cm / 100 })}
            />

            <Slider
              label={t.scalePanel.chairRotation}
              value={chairRotationDeg}
              min={-180}
              max={180}
              step={5}
              unit={t.units.deg}
              onChange={setChairRotationDeg}
            />

            <button
              type="button"
              onClick={resetChairPlacement}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              {t.scalePanel.resetChairs}
            </button>
          </div>
        )}
      </div>

      {/* GROUP 3: Dimensions */}
      <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2.5">
        <GroupHeader icon={<Ruler className="w-3.5 h-3.5" />} title={t.scalePanel.groupDimensions} />

        <ScaleSwitch
          label={t.scalePanel.showGuides}
          checked={showDimensions}
          onToggle={toggleDimensions}
        />

        <ScaleSwitch
          label={t.scalePanel.showHumanHeight}
          checked={showHumanHeight}
          onToggle={() => setShowHumanHeight(!showHumanHeight)}
        />

        <ScaleSwitch
          label={t.scalePanel.showFurnitureDims}
          checked={showFurnitureMeasurements}
          onToggle={() => setShowFurnitureMeasurements(!showFurnitureMeasurements)}
        />

        <div className="space-y-1">
          <ScaleSwitch
            label={t.scalePanel.showErgoGuides}
            checked={showErgonomicGuides}
            onToggle={() => setShowErgonomicGuides(!showErgonomicGuides)}
          />
          {showErgonomicGuides && (
            <p className="text-[10px] text-[var(--text-secondary)]">
              {t.scalePanel.ergoDisclaimer}
            </p>
          )}
        </div>

        <div className="pt-1">
          <SegmentedControl<DimensionUnit>
            label={t.scalePanel.measurementUnit}
            value={unit}
            options={[
              { value: 'mm', label: t.units.mm },
              { value: 'cm', label: t.units.cm },
              { value: 'm', label: t.units.m },
            ]}
            onChange={setUnit}
          />
        </div>
      </div>

      {/* GROUP 4: Scene */}
      <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2.5">
        <GroupHeader icon={<Sparkles className="w-3.5 h-3.5" />} title={t.scalePanel.groupScene} />

        <ScaleSwitch
          label={t.scalePanel.showGrid}
          checked={showGrid}
          onToggle={toggleGrid}
        />

        <ScaleSwitch
          label={t.scalePanel.showFloor}
          checked={showFloor}
          onToggle={() => setShowFloor(!showFloor)}
        />

        <ScaleSwitch
          label={t.scalePanel.showShadows}
          checked={showShadows}
          onToggle={() => setShowShadows(!showShadows)}
        />

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={fitEntireScene}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
              cameraFramingMode === 'scene'
                ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Expand className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.scalePanel.fitEntireScene}</span>
          </button>

          <button
            type="button"
            onClick={focusFurnitureOnly}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
              cameraFramingMode === 'furniture'
                ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Focus className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.scalePanel.furnitureOnlyView}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
