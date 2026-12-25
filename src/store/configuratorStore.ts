import { create } from 'zustand';
import { FURNITURE_PRESETS, cloneConfig } from '@/src/data/presets';
import {
  ENVIRONMENT_PRESETS,
  STUDIO_DEFAULT_ENVIRONMENT,
  cloneEnvironmentConfig,
} from '@/src/data/environmentPresets';
import { applyInteriorStyleToEnvironment } from '@/src/lib/environment/interiorStyles';
import {
  INTERIOR_OBJECT_DEFAULTS,
  ROOM_LIGHTING_PRESETS,
  clampFurniturePlacement,
  snapFurnitureToWall,
} from '@/src/lib/environment/roomMath';
import {
  getDefaultHeightCmForModel,
  getDefaultPoseForModel,
  getSmartChairDefaults,
} from '@/src/lib/scale/smartPlacement';
import {
  AppLanguage,
  CameraFramingMode,
  CameraPreset,
  ChairTypeId,
  DimensionUnit,
  HumanModelId,
  HumanPose,
  HumanPositionPreset,
  MobileDesignSubTab,
  MobileNavTab,
  ProjectionMode,
  ResolvedTheme,
  SavedDesign,
  ScaleOffset2D,
  SelectedPart,
  SidebarSectionId,
  StudioTheme,
  ThemeMode,
} from '@/src/types/configurator';
import {
  ArchitecturalOpening,
  EnvironmentConfig,
  EnvironmentObjectInstance,
  FurnitureRoomPlacement,
  InteriorObjectType,
  InteriorStyleId,
  RoomLightingPreset,
  WallSide,
} from '@/src/types/environment';
import {
  BrandingElement,
  BrandingSurfaceId,
  CustomFontAsset,
} from '@/src/types/branding';
import {
  FurnitureConfig,
  MaterialSpec,
  PanelOverride,
} from '@/src/types/furniture';
import { AppMode, WorkspaceMode } from '@/src/types/configurator';
import { createDefaultTechnicalDrawingSettings } from '@/src/lib/drawings/drawingEngine';
import {
  DrawingTitleBlockConfig,
  ManualAnnotationItem,
  TechnicalDrawingSettings,
} from '@/src/types/technicalDrawing';

const STORAGE_KEY = 'formwork_saved_designs_v1';
const LANG_STORAGE_KEY = 'metal_sign_language_v1';
const THEME_STORAGE_KEY = 'metal_sign_theme_v1';
const TOUCH_HINT_KEY = 'metal_sign_touch_hint_v1';
const APP_MODE_STORAGE_KEY = 'metal_sign_app_mode_v1';
const MAX_HISTORY = 40;

function loadInitialAppMode(): AppMode {
  try {
    const raw = localStorage.getItem(APP_MODE_STORAGE_KEY);
    if (raw === 'public' || raw === 'admin') return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'public';
}

function loadTouchHintDismissed(): boolean {
  try {
    return localStorage.getItem(TOUCH_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function resolveThemeFromMode(mode: ThemeMode): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'dark';
}

function applyDocumentTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.classList.toggle('dark', resolved === 'dark');
  root.classList.toggle('light', resolved === 'light');
}

function loadInitialThemeMode(): { mode: ThemeMode; resolved: ResolvedTheme } {
  let mode: ThemeMode = 'dark';
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      mode = raw;
    }
  } catch {
    // Ignore storage access errors
  }
  const resolved = resolveThemeFromMode(mode);
  applyDocumentTheme(resolved);
  return { mode, resolved };
}

function applyDocumentDirection(lang: AppLanguage): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' || lang === 'ar' ? 'rtl' : 'ltr';
}

function loadInitialLanguage(): AppLanguage {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'fa' || raw === 'ar') {
      applyDocumentDirection(raw);
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  applyDocumentDirection('en');
  return 'en';
}

function loadInitialSavedDesigns(): SavedDesign[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistDesigns(designs: SavedDesign[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

interface ConfiguratorState {
  config: FurnitureConfig;
  past: FurnitureConfig[];
  future: FurnitureConfig[];

  // Viewport & Inspector UI State
  appMode: AppMode;
  language: AppLanguage;
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  selectedPart: SelectedPart;
  hoveredPart: SelectedPart;
  unit: DimensionUnit;
  cameraPreset: CameraPreset;
  cameraTriggerId: number;
  projectionMode: ProjectionMode;
  showGrid: boolean;
  showDimensions: boolean;
  studioTheme: StudioTheme;
  explodedView: number; // 0 to 1
  openSections: Record<SidebarSectionId, boolean>;
  presetTransitionKey: number;

  // Scale & Environment Visualization State (completely isolated from furniture config & exports)
  showHuman: boolean;
  humanModel: HumanModelId;
  humanPose: HumanPose;
  humanHeightCm: number;
  humanPositionPreset: HumanPositionPreset;
  humanOffset: ScaleOffset2D;
  humanRotationDeg: number;

  showChairs: boolean;
  chairType: ChairTypeId;
  chairCount: number;
  chairTypeCustomized: boolean;
  chairCountCustomized: boolean;
  chairOffset: ScaleOffset2D;
  chairRotationDeg: number;

  showHumanHeight: boolean;
  showFurnitureMeasurements: boolean;
  showErgonomicGuides: boolean;
  showFloor: boolean;
  showShadows: boolean;
  cameraFramingMode: CameraFramingMode;

  // Modals & Drawers
  savedDesigns: SavedDesign[];
  savedModalOpen: boolean;
  exportModalOpen: boolean;
  quoteModalOpen: boolean;
  mobileDrawerTab: 'none' | 'configure' | 'specs';
  mobileNavTab: MobileNavTab;
  mobileDesignSubTab: MobileDesignSubTab;
  touchHintDismissed: boolean;

  // 3D Logo & Branding Editor UI State (kept separate from FurnitureConfig & exports)
  selectedBrandingId: string | null;
  brandingEditMode: boolean;
  brandingSurfacePickMode: boolean;
  isDraggingBranding: boolean;
  activeBrandingSurfaceId: BrandingSurfaceId;

  // 3D Room & Store Environment State (isolated from FurnitureConfig & furniture JSON exports)
  environment: EnvironmentConfig;
  selectedEnvObjectId: string | null;

  // Technical Drawing & Manufacturing Documentation Module State
  workspaceMode: WorkspaceMode;
  technicalDrawing: TechnicalDrawingSettings;

  // Screenshot capture hook provided by 3D Viewport
  captureScreenshotFn: (() => string | null) | null;
  setCaptureScreenshotFn: (fn: (() => string | null) | null) => void;
  captureScreenshot: () => string | null;

  // Actions
  updateConfig: (
    updater: (draft: FurnitureConfig) => FurnitureConfig,
    recordHistory?: boolean
  ) => void;
  setProjectName: (name: string) => void;
  applyPreset: (presetId: string) => void;
  loadConfig: (cfg: FurnitureConfig) => void;
  resetDesign: () => void;
  undo: () => void;
  redo: () => void;

  setSelectedPart: (part: SelectedPart) => void;
  setHoveredPart: (part: SelectedPart) => void;
  setPanelOverride: (panelIndex: number, override: Partial<PanelOverride>) => void;
  clearPanelOverride: (panelIndex: number) => void;
  setComponentMaterial: (
    component:
      | 'primaryFacade'
      | 'accentFacade'
      | 'countertop'
      | 'sidePanels'
      | 'base'
      | 'core',
    material: MaterialSpec
  ) => void;

  setLanguage: (lang: AppLanguage) => void;
  setThemeMode: (mode: ThemeMode) => void;
  syncSystemTheme: () => void;
  setUnit: (unit: DimensionUnit) => void;
  triggerCameraPreset: (preset: CameraPreset) => void;
  setProjectionMode: (mode: ProjectionMode) => void;
  toggleGrid: () => void;
  toggleDimensions: () => void;
  toggleStudioTheme: () => void;
  setExplodedView: (val: number) => void;
  toggleSection: (id: SidebarSectionId) => void;
  openOnlySection: (id: SidebarSectionId) => void;

  // Scale & Environment Actions
  setShowHuman: (show: boolean) => void;
  setHumanModel: (model: HumanModelId) => void;
  setHumanPose: (pose: HumanPose) => void;
  setHumanHeightCm: (cm: number) => void;
  setHumanPositionPreset: (preset: HumanPositionPreset) => void;
  setHumanOffset: (offset: ScaleOffset2D) => void;
  setHumanRotationDeg: (deg: number) => void;
  resetHumanPlacement: () => void;

  setShowChairs: (show: boolean) => void;
  setChairType: (type: ChairTypeId) => void;
  setChairCount: (count: number) => void;
  setChairOffset: (offset: ScaleOffset2D) => void;
  setChairRotationDeg: (deg: number) => void;
  resetChairPlacement: () => void;

  setShowHumanHeight: (show: boolean) => void;
  setShowFurnitureMeasurements: (show: boolean) => void;
  setShowErgonomicGuides: (show: boolean) => void;
  setShowFloor: (show: boolean) => void;
  setShowShadows: (show: boolean) => void;
  setCameraFramingMode: (mode: CameraFramingMode) => void;
  fitEntireScene: () => void;
  focusFurnitureOnly: () => void;

  setSavedModalOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setQuoteModalOpen: (open: boolean) => void;
  setMobileDrawerTab: (tab: 'none' | 'configure' | 'specs') => void;
  setMobileNavTab: (tab: MobileNavTab) => void;
  setMobileDesignSubTab: (tab: MobileDesignSubTab) => void;
  dismissTouchHint: () => void;

  // Branding Actions
  setSelectedBrandingId: (id: string | null) => void;
  setBrandingEditMode: (enabled: boolean) => void;
  setBrandingSurfacePickMode: (enabled: boolean) => void;
  setIsDraggingBranding: (dragging: boolean) => void;
  setActiveBrandingSurfaceId: (surfaceId: BrandingSurfaceId) => void;
  addBrandingElement: (element: BrandingElement) => void;
  updateBrandingElement: (
    id: string,
    patch: Partial<BrandingElement>,
    recordHistory?: boolean
  ) => void;
  commitBrandingSnapshot: (beforeConfig: FurnitureConfig) => void;
  duplicateBrandingElement: (id: string) => void;
  deleteBrandingElement: (id: string) => void;
  toggleBrandingVisibility: (id: string) => void;
  addCustomFont: (font: CustomFontAsset) => void;

  saveCurrentDesign: (customName?: string) => SavedDesign;
  duplicateDesign: (designId: string) => void;
  deleteSavedDesign: (designId: string) => void;
  loadSavedDesign: (designId: string) => void;

  // 3D Room & Store Environment Actions
  setEnvironmentEnabled: (enabled: boolean) => void;
  applyEnvironmentPreset: (presetId: string) => void;
  applyInteriorStyle: (styleId: InteriorStyleId) => void;
  updateEnvironment: (
    updater: (draft: EnvironmentConfig) => EnvironmentConfig
  ) => void;
  setRoomLightingPreset: (preset: RoomLightingPreset) => void;
  resetEnvironmentToPreset: () => void;
  setFurniturePlacement: (
    patch: Partial<FurnitureRoomPlacement>,
    clamp?: boolean
  ) => void;
  centerFurnitureInRoom: () => void;
  snapFurnitureToRoomWall: (wall: WallSide) => void;
  resetFurniturePlacement: () => void;
  addEnvironmentOpening: (opening: Omit<ArchitecturalOpening, 'id'>) => void;
  updateEnvironmentOpening: (
    id: string,
    patch: Partial<ArchitecturalOpening>
  ) => void;
  removeEnvironmentOpening: (id: string) => void;
  addEnvironmentObject: (type: InteriorObjectType, displayName: string) => void;
  updateEnvironmentObject: (
    id: string,
    patch: Partial<EnvironmentObjectInstance>
  ) => void;
  duplicateEnvironmentObject: (id: string) => void;
  removeEnvironmentObject: (id: string) => void;
  selectEnvironmentObject: (id: string | null) => void;

  // Technical Drawing & App Mode Actions
  setAppMode: (mode: AppMode) => void;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  updateTechnicalDrawing: (
    updater: (draft: TechnicalDrawingSettings) => TechnicalDrawingSettings
  ) => void;
  updateDrawingTitleBlock: (patch: Partial<DrawingTitleBlockConfig>) => void;
  toggleExplodedComponentVisibility: (componentId: string) => void;
  addManualAnnotation: (item: Omit<ManualAnnotationItem, 'id'>) => void;
  updateManualAnnotation: (id: string, patch: Partial<ManualAnnotationItem>) => void;
  removeManualAnnotation: (id: string) => void;
  resetTechnicalDrawingSettings: () => void;
}

const initialConfig = cloneConfig(FURNITURE_PRESETS[0].config);
const initialChairDefaults = getSmartChairDefaults(initialConfig);
const initialTheme = loadInitialThemeMode();

export const useConfiguratorStore = create<ConfiguratorState>((set, get) => ({
  config: initialConfig,
  past: [],
  future: [],

  language: loadInitialLanguage(),
  themeMode: initialTheme.mode,
  resolvedTheme: initialTheme.resolved,
  selectedPart: null,
  hoveredPart: null,
  unit: 'cm',
  cameraPreset: 'perspective',
  cameraTriggerId: 0,
  projectionMode: 'perspective',
  showGrid: true,
  showDimensions: true,
  studioTheme: 'dark-gallery',
  explodedView: 0,
  presetTransitionKey: 0,
  openSections: {
    presets: true,
    environment: false,
    branding: false,
    'scale-environment': true,
    dimensions: true,
    geometry: true,
    'front-panels': false,
    'side-panels': false,
    countertop: false,
    materials: true,
    lighting: true,
    accessories: false,
    finishing: false,
  },

  showHuman: false,
  humanModel: 'standing-male',
  humanPose: 'standing',
  humanHeightCm: 175,
  humanPositionPreset: 'front-right',
  humanOffset: { x: 0, z: 0 },
  humanRotationDeg: 0,

  showChairs: false,
  chairType: initialChairDefaults.chairType,
  chairCount: initialChairDefaults.chairCount,
  chairTypeCustomized: false,
  chairCountCustomized: false,
  chairOffset: { x: 0, z: 0 },
  chairRotationDeg: 0,

  showHumanHeight: true,
  showFurnitureMeasurements: true,
  showErgonomicGuides: false,
  showFloor: true,
  showShadows: true,
  cameraFramingMode: 'furniture',

  savedDesigns: loadInitialSavedDesigns(),
  savedModalOpen: false,
  exportModalOpen: false,
  quoteModalOpen: false,
  mobileDrawerTab: 'none',
  mobileNavTab: 'none',
  mobileDesignSubTab: 'presets',
  touchHintDismissed: loadTouchHintDismissed(),

  selectedBrandingId: null,
  brandingEditMode: false,
  brandingSurfacePickMode: false,
  isDraggingBranding: false,
  activeBrandingSurfaceId: 'front-panel-0',

  environment: cloneEnvironmentConfig(STUDIO_DEFAULT_ENVIRONMENT),
  selectedEnvObjectId: null,

  appMode: loadInitialAppMode(),
  workspaceMode: '3d-studio',
  technicalDrawing: createDefaultTechnicalDrawingSettings(initialConfig.projectName),

  captureScreenshotFn: null,
  setCaptureScreenshotFn: (fn) => set({ captureScreenshotFn: fn }),
  captureScreenshot: () => {
    const fn = get().captureScreenshotFn;
    return fn ? fn() : null;
  },

  updateConfig: (updater, recordHistory = true) => {
    const current = get().config;
    const next = updater(cloneConfig(current));
    if (recordHistory) {
      const nextPast = [...get().past, cloneConfig(current)].slice(-MAX_HISTORY);
      set({ config: next, past: nextPast, future: [] });
    } else {
      set({ config: next });
    }
  },

  setProjectName: (name) => {
    get().updateConfig((draft) => {
      draft.projectName = name;
      return draft;
    });
    const td = get().technicalDrawing;
    set({
      technicalDrawing: {
        ...td,
        titleBlock: {
          ...td.titleBlock,
          productName: name,
        },
      },
    });
  },

  applyPreset: (presetId) => {
    const found = FURNITURE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    const current = get().config;
    const next = cloneConfig(found.config);
    if (current.branding && current.branding.length > 0) {
      next.branding = JSON.parse(JSON.stringify(current.branding));
    }
    if (current.customFonts && current.customFonts.length > 0) {
      next.customFonts = JSON.parse(JSON.stringify(current.customFonts));
    }
    const smartChairs = getSmartChairDefaults(next);
    const td = get().technicalDrawing;
    set({
      config: next,
      past: [...get().past, cloneConfig(current)].slice(-MAX_HISTORY),
      future: [],
      selectedPart: null,
      presetTransitionKey: get().presetTransitionKey + 1,
      chairType: get().chairTypeCustomized ? get().chairType : smartChairs.chairType,
      chairCount: get().chairCountCustomized ? get().chairCount : smartChairs.chairCount,
      technicalDrawing: {
        ...td,
        selectedComponentId: null,
        hiddenExplodedIds: [],
        titleBlock: {
          ...td.titleBlock,
          productName: next.projectName,
        },
      },
    });
  },

  loadConfig: (cfg) => {
    const current = get().config;
    const cloned = cloneConfig(cfg);
    if (!Array.isArray(cloned.branding)) cloned.branding = [];
    if (!Array.isArray(cloned.customFonts)) cloned.customFonts = [];
    const smartChairs = getSmartChairDefaults(cloned);
    const td = get().technicalDrawing;
    set({
      config: cloned,
      past: [...get().past, cloneConfig(current)].slice(-MAX_HISTORY),
      future: [],
      selectedPart: null,
      selectedBrandingId: cloned.branding[0]?.id ?? null,
      brandingEditMode: false,
      brandingSurfacePickMode: false,
      presetTransitionKey: get().presetTransitionKey + 1,
      chairType: get().chairTypeCustomized ? get().chairType : smartChairs.chairType,
      chairCount: get().chairCountCustomized ? get().chairCount : smartChairs.chairCount,
      technicalDrawing: {
        ...td,
        selectedComponentId: null,
        hiddenExplodedIds: [],
        titleBlock: {
          ...td.titleBlock,
          productName: cloned.projectName,
        },
      },
    });
  },

  resetDesign: () => {
    const current = get().config;
    const basePreset =
      FURNITURE_PRESETS.find((p) => p.id === current.presetId) ?? FURNITURE_PRESETS[0];
    const next = cloneConfig(basePreset.config);
    const smartChairs = getSmartChairDefaults(next);
    set({
      config: next,
      past: [...get().past, cloneConfig(current)].slice(-MAX_HISTORY),
      future: [],
      selectedPart: null,
      selectedBrandingId: null,
      brandingEditMode: false,
      brandingSurfacePickMode: false,
      isDraggingBranding: false,
      explodedView: 0,
      presetTransitionKey: get().presetTransitionKey + 1,
      chairType: smartChairs.chairType,
      chairCount: smartChairs.chairCount,
      chairTypeCustomized: false,
      chairCountCustomized: false,
      technicalDrawing: createDefaultTechnicalDrawingSettings(next.projectName),
    });
  },

  undo: () => {
    const { past, config, future } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      config: cloneConfig(previous),
      past: past.slice(0, -1),
      future: [cloneConfig(config), ...future].slice(0, MAX_HISTORY),
    });
  },

  redo: () => {
    const { past, config, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      config: cloneConfig(next),
      past: [...past, cloneConfig(config)].slice(-MAX_HISTORY),
      future: future.slice(1),
    });
  },

  setSelectedPart: (part) => set({ selectedPart: part }),
  setHoveredPart: (part) => set({ hoveredPart: part }),

  setPanelOverride: (panelIndex, override) =>
    get().updateConfig((draft) => {
      const prev = draft.materials.panelOverrides[panelIndex] ?? {};
      draft.materials.panelOverrides[panelIndex] = { ...prev, ...override };
      return draft;
    }),

  clearPanelOverride: (panelIndex) =>
    get().updateConfig((draft) => {
      delete draft.materials.panelOverrides[panelIndex];
      return draft;
    }),

  setComponentMaterial: (component, material) =>
    get().updateConfig((draft) => {
      draft.materials[component] = { ...material };
      return draft;
    }),

  setLanguage: (language) => {
    applyDocumentDirection(language);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
    set({ language });
  },

  setThemeMode: (themeMode) => {
    const resolvedTheme = resolveThemeFromMode(themeMode);
    applyDocumentTheme(resolvedTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage access errors
    }
    set({ themeMode, resolvedTheme });
  },

  syncSystemTheme: () => {
    const mode = get().themeMode;
    if (mode !== 'system') return;
    const resolvedTheme = resolveThemeFromMode('system');
    applyDocumentTheme(resolvedTheme);
    set({ resolvedTheme });
  },

  setUnit: (unit) => set({ unit }),

  triggerCameraPreset: (preset) =>
    set({
      cameraPreset: preset,
      cameraTriggerId: get().cameraTriggerId + 1,
    }),

  setProjectionMode: (mode) => set({ projectionMode: mode }),
  toggleGrid: () => set({ showGrid: !get().showGrid }),
  toggleDimensions: () => set({ showDimensions: !get().showDimensions }),
  toggleStudioTheme: () =>
    set({
      studioTheme:
        get().studioTheme === 'dark-gallery' ? 'warm-showroom' : 'dark-gallery',
    }),
  setExplodedView: (val) => set({ explodedView: val }),

  toggleSection: (id) =>
    set({
      openSections: {
        ...get().openSections,
        [id]: !get().openSections[id],
      },
    }),

  openOnlySection: (id) =>
    set({
      openSections: {
        ...get().openSections,
        [id]: true,
      },
    }),

  setShowHuman: (showHuman) => set({ showHuman }),
  setHumanModel: (humanModel) =>
    set({
      humanModel,
      humanPose: getDefaultPoseForModel(humanModel),
      humanHeightCm: getDefaultHeightCmForModel(humanModel),
    }),
  setHumanPose: (humanPose) => set({ humanPose }),
  setHumanHeightCm: (humanHeightCm) => set({ humanHeightCm }),
  setHumanPositionPreset: (humanPositionPreset) => set({ humanPositionPreset }),
  setHumanOffset: (humanOffset) => set({ humanOffset }),
  setHumanRotationDeg: (humanRotationDeg) => set({ humanRotationDeg }),
  resetHumanPlacement: () => {
    const model = get().humanModel;
    set({
      humanPositionPreset: 'front-right',
      humanOffset: { x: 0, z: 0 },
      humanRotationDeg: 0,
      humanPose: getDefaultPoseForModel(model),
      humanHeightCm: getDefaultHeightCmForModel(model),
    });
  },

  setShowChairs: (showChairs) => set({ showChairs }),
  setChairType: (chairType) => set({ chairType, chairTypeCustomized: true }),
  setChairCount: (chairCount) =>
    set({
      chairCount: Math.max(1, Math.min(12, Math.round(chairCount))),
      chairCountCustomized: true,
    }),
  setChairOffset: (chairOffset) => set({ chairOffset }),
  setChairRotationDeg: (chairRotationDeg) => set({ chairRotationDeg }),
  resetChairPlacement: () => {
    const defaults = getSmartChairDefaults(get().config);
    set({
      chairType: defaults.chairType,
      chairCount: defaults.chairCount,
      chairTypeCustomized: false,
      chairCountCustomized: false,
      chairOffset: { x: 0, z: 0 },
      chairRotationDeg: 0,
    });
  },

  setShowHumanHeight: (showHumanHeight) => set({ showHumanHeight }),
  setShowFurnitureMeasurements: (showFurnitureMeasurements) =>
    set({ showFurnitureMeasurements }),
  setShowErgonomicGuides: (showErgonomicGuides) => set({ showErgonomicGuides }),
  setShowFloor: (showFloor) => set({ showFloor }),
  setShowShadows: (showShadows) => set({ showShadows }),
  setCameraFramingMode: (cameraFramingMode) =>
    set({
      cameraFramingMode,
      cameraTriggerId: get().cameraTriggerId + 1,
    }),
  fitEntireScene: () =>
    set({
      cameraFramingMode: 'scene',
      cameraTriggerId: get().cameraTriggerId + 1,
    }),
  focusFurnitureOnly: () =>
    set({
      cameraFramingMode: 'furniture',
      cameraTriggerId: get().cameraTriggerId + 1,
    }),

  setSavedModalOpen: (open) => set({ savedModalOpen: open }),
  setExportModalOpen: (open) => set({ exportModalOpen: open }),
  setQuoteModalOpen: (open) => set({ quoteModalOpen: open }),
  setMobileDrawerTab: (tab) => set({ mobileDrawerTab: tab }),
  setMobileNavTab: (tab) => set({ mobileNavTab: tab }),
  setMobileDesignSubTab: (tab) => set({ mobileDesignSubTab: tab }),
  dismissTouchHint: () => {
    try {
      localStorage.setItem(TOUCH_HINT_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
    set({ touchHintDismissed: true });
  },

  setSelectedBrandingId: (selectedBrandingId) => set({ selectedBrandingId }),
  setBrandingEditMode: (brandingEditMode) =>
    set((state) => ({
      brandingEditMode,
      brandingSurfacePickMode: brandingEditMode ? false : state.brandingSurfacePickMode,
      isDraggingBranding: false,
    })),
  setBrandingSurfacePickMode: (brandingSurfacePickMode) =>
    set((state) => ({
      brandingSurfacePickMode,
      brandingEditMode: brandingSurfacePickMode ? false : state.brandingEditMode,
      isDraggingBranding: false,
    })),
  setIsDraggingBranding: (isDraggingBranding) => set({ isDraggingBranding }),
  setActiveBrandingSurfaceId: (activeBrandingSurfaceId) =>
    set({ activeBrandingSurfaceId }),

  addBrandingElement: (element) => {
    get().updateConfig((draft) => {
      const list = draft.branding ?? [];
      draft.branding = [...list, element];
      return draft;
    });
    set({
      selectedBrandingId: element.id,
      activeBrandingSurfaceId: element.surfaceId,
    });
  },

  updateBrandingElement: (id, patch, recordHistory = true) => {
    get().updateConfig((draft) => {
      const list = draft.branding ?? [];
      draft.branding = list.map((el) => (el.id === id ? { ...el, ...patch } : el));
      return draft;
    }, recordHistory);
  },

  commitBrandingSnapshot: (beforeConfig) => {
    const current = get().config;
    const nextPast = [...get().past, cloneConfig(beforeConfig)].slice(-MAX_HISTORY);
    set({ config: cloneConfig(current), past: nextPast, future: [] });
  },

  duplicateBrandingElement: (id) => {
    const currentList = get().config.branding ?? [];
    const source = currentList.find((el) => el.id === id);
    if (!source) return;
    const copy: BrandingElement = {
      ...JSON.parse(JSON.stringify(source)),
      id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (Copy)`,
      position: {
        ...source.position,
        xCm: source.position.xCm + 4,
        yCm: source.position.yCm - 4,
      },
    };
    get().updateConfig((draft) => {
      draft.branding = [...(draft.branding ?? []), copy];
      return draft;
    });
    set({ selectedBrandingId: copy.id });
  },

  deleteBrandingElement: (id) => {
    const remaining = (get().config.branding ?? []).filter((el) => el.id !== id);
    get().updateConfig((draft) => {
      draft.branding = remaining;
      return draft;
    });
    if (get().selectedBrandingId === id) {
      set({
        selectedBrandingId: remaining[0]?.id ?? null,
        brandingEditMode: remaining.length > 0 ? get().brandingEditMode : false,
      });
    }
  },

  toggleBrandingVisibility: (id) => {
    get().updateConfig((draft) => {
      draft.branding = (draft.branding ?? []).map((el) =>
        el.id === id ? { ...el, visible: !el.visible } : el
      );
      return draft;
    });
  },

  addCustomFont: (font) => {
    get().updateConfig((draft) => {
      draft.customFonts = [...(draft.customFonts ?? []), font];
      return draft;
    });
  },

  saveCurrentDesign: (customName) => {
    const cfg = cloneConfig(get().config);
    const envCopy = cloneEnvironmentConfig(get().environment);
    const tdCopy: TechnicalDrawingSettings = JSON.parse(
      JSON.stringify(get().technicalDrawing)
    );
    const name = (customName ?? cfg.projectName).trim() || 'Untitled Design';
    cfg.projectName = name;
    tdCopy.titleBlock.productName = name;
    const entry: SavedDesign = {
      id: `design-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      updatedAt: new Date().toISOString(),
      category: cfg.category,
      config: cfg,
      environment: envCopy,
      technicalDrawing: tdCopy,
    };
    const next = [entry, ...get().savedDesigns];
    persistDesigns(next);
    set({ savedDesigns: next, config: cfg, technicalDrawing: tdCopy });
    return entry;
  },

  duplicateDesign: (designId) => {
    const found = get().savedDesigns.find((d) => d.id === designId);
    if (!found) return;
    const copyCfg = cloneConfig(found.config);
    copyCfg.projectName = `${found.name} (Copy)`;
    const copyTd = found.technicalDrawing
      ? (JSON.parse(JSON.stringify(found.technicalDrawing)) as TechnicalDrawingSettings)
      : undefined;
    if (copyTd) {
      copyTd.titleBlock.productName = copyCfg.projectName;
    }
    const entry: SavedDesign = {
      id: `design-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: copyCfg.projectName,
      updatedAt: new Date().toISOString(),
      category: copyCfg.category,
      config: copyCfg,
      environment: found.environment
        ? cloneEnvironmentConfig(found.environment)
        : undefined,
      technicalDrawing: copyTd,
    };
    const next = [entry, ...get().savedDesigns];
    persistDesigns(next);
    set({ savedDesigns: next });
  },

  deleteSavedDesign: (designId) => {
    const next = get().savedDesigns.filter((d) => d.id !== designId);
    persistDesigns(next);
    set({ savedDesigns: next });
  },

  loadSavedDesign: (designId) => {
    const found = get().savedDesigns.find((d) => d.id === designId);
    if (!found) return;
    get().loadConfig(found.config);
    const restoredTd = found.technicalDrawing
      ? (JSON.parse(JSON.stringify(found.technicalDrawing)) as TechnicalDrawingSettings)
      : createDefaultTechnicalDrawingSettings(found.config.projectName);
    set({
      environment: found.environment
        ? cloneEnvironmentConfig(found.environment)
        : cloneEnvironmentConfig(STUDIO_DEFAULT_ENVIRONMENT),
      technicalDrawing: restoredTd,
      selectedEnvObjectId: null,
      savedModalOpen: false,
    });
  },

  setEnvironmentEnabled: (enabled) => {
    const current = get().environment;
    if (enabled && current.presetId === 'studio-default') {
      const firstRoom = ENVIRONMENT_PRESETS[0];
      set({
        environment: cloneEnvironmentConfig(firstRoom.config),
        selectedEnvObjectId: null,
        cameraFramingMode: 'scene',
        cameraPreset: 'room-overview',
        cameraTriggerId: get().cameraTriggerId + 1,
      });
      return;
    }
    set({
      environment: {
        ...cloneEnvironmentConfig(current),
        enabled,
      },
      selectedEnvObjectId: null,
      cameraFramingMode: enabled ? 'scene' : 'furniture',
      cameraPreset: enabled ? 'room-overview' : 'perspective',
      cameraTriggerId: get().cameraTriggerId + 1,
    });
  },

  applyEnvironmentPreset: (presetId) => {
    if (presetId === 'studio-default') {
      set({
        environment: cloneEnvironmentConfig(STUDIO_DEFAULT_ENVIRONMENT),
        selectedEnvObjectId: null,
        cameraFramingMode: 'furniture',
        cameraPreset: 'perspective',
        cameraTriggerId: get().cameraTriggerId + 1,
      });
      return;
    }
    const found = ENVIRONMENT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    set({
      environment: cloneEnvironmentConfig(found.config),
      selectedEnvObjectId: null,
      cameraFramingMode: 'scene',
      cameraPreset: 'room-overview',
      cameraTriggerId: get().cameraTriggerId + 1,
    });
  },

  applyInteriorStyle: (styleId) => {
    const nextEnv = applyInteriorStyleToEnvironment(get().environment, styleId);
    set({ environment: nextEnv });
  },

  updateEnvironment: (updater) => {
    const next = updater(cloneEnvironmentConfig(get().environment));
    set({ environment: next });
  },

  setRoomLightingPreset: (preset) => {
    const def = ROOM_LIGHTING_PRESETS[preset];
    get().updateEnvironment((draft) => {
      draft.lighting = {
        preset,
        ...def,
      };
      return draft;
    });
  },

  resetEnvironmentToPreset: () => {
    const cur = get().environment;
    const found = ENVIRONMENT_PRESETS.find((p) => p.id === cur.presetId);
    if (!found) {
      set({
        environment: cloneEnvironmentConfig(STUDIO_DEFAULT_ENVIRONMENT),
        selectedEnvObjectId: null,
      });
      return;
    }
    set({
      environment: cloneEnvironmentConfig(found.config),
      selectedEnvObjectId: null,
      cameraTriggerId: get().cameraTriggerId + 1,
    });
  },

  setFurniturePlacement: (patch, clamp = true) => {
    const furniture = get().config;
    get().updateEnvironment((draft) => {
      const merged = {
        ...draft.furniturePlacement,
        ...patch,
      };
      if (clamp && (patch.xMm !== undefined || patch.zMm !== undefined)) {
        const clamped = clampFurniturePlacement(
          furniture,
          { ...draft, furniturePlacement: merged },
          merged.xMm,
          merged.zMm
        );
        merged.xMm = clamped.xMm;
        merged.zMm = clamped.zMm;
      }
      draft.furniturePlacement = merged;
      return draft;
    });
  },

  centerFurnitureInRoom: () => {
    get().updateEnvironment((draft) => {
      draft.furniturePlacement.xMm = 0;
      draft.furniturePlacement.zMm = 0;
      return draft;
    });
  },

  snapFurnitureToRoomWall: (wall) => {
    const furniture = get().config;
    const env = get().environment;
    const pos = snapFurnitureToWall(furniture, env, wall);
    get().updateEnvironment((draft) => {
      draft.furniturePlacement.xMm = pos.xMm;
      draft.furniturePlacement.zMm = pos.zMm;
      return draft;
    });
  },

  resetFurniturePlacement: () => {
    get().updateEnvironment((draft) => {
      draft.furniturePlacement.xMm = 0;
      draft.furniturePlacement.zMm = 0;
      draft.furniturePlacement.rotationYDeg = 0;
      return draft;
    });
  },

  addEnvironmentOpening: (opening) => {
    const id = `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    get().updateEnvironment((draft) => {
      draft.openings.push({ id, ...opening });
      return draft;
    });
  },

  updateEnvironmentOpening: (id, patch) => {
    get().updateEnvironment((draft) => {
      draft.openings = draft.openings.map((op) =>
        op.id === id ? { ...op, ...patch } : op
      );
      return draft;
    });
  },

  removeEnvironmentOpening: (id) => {
    get().updateEnvironment((draft) => {
      draft.openings = draft.openings.filter((op) => op.id !== id);
      return draft;
    });
  },

  addEnvironmentObject: (type, displayName) => {
    const id = `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const defs = INTERIOR_OBJECT_DEFAULTS[type];
    const existingCount = get().environment.objects.length;
    const offsetAngle = (existingCount % 8) * 0.78;
    const xMm = Math.round(Math.cos(offsetAngle) * 1450);
    const zMm = Math.round(Math.sin(offsetAngle) * 1350);

    const newObj: EnvironmentObjectInstance = {
      id,
      type,
      name: displayName,
      visible: true,
      xMm,
      zMm,
      rotationYDeg: 0,
      scale: defs.defaultScale,
      color: defs.defaultColor,
    };

    get().updateEnvironment((draft) => {
      draft.objects.push(newObj);
      return draft;
    });
    set({ selectedEnvObjectId: id });
  },

  updateEnvironmentObject: (id, patch) => {
    get().updateEnvironment((draft) => {
      draft.objects = draft.objects.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );
      return draft;
    });
  },

  duplicateEnvironmentObject: (id) => {
    const src = get().environment.objects.find((o) => o.id === id);
    if (!src) return;
    const copy: EnvironmentObjectInstance = {
      ...src,
      id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${src.name} (Copy)`,
      xMm: src.xMm + 350,
      zMm: src.zMm + 350,
    };
    get().updateEnvironment((draft) => {
      draft.objects.push(copy);
      return draft;
    });
    set({ selectedEnvObjectId: copy.id });
  },

  removeEnvironmentObject: (id) => {
    get().updateEnvironment((draft) => {
      draft.objects = draft.objects.filter((o) => o.id !== id);
      return draft;
    });
    if (get().selectedEnvObjectId === id) {
      const rem = get().environment.objects[0]?.id ?? null;
      set({ selectedEnvObjectId: rem });
    }
  },

  selectEnvironmentObject: (id) => set({ selectedEnvObjectId: id }),

  setAppMode: (appMode) => {
    try {
      localStorage.setItem(APP_MODE_STORAGE_KEY, appMode);
    } catch {
      // Ignore storage access errors
    }
    if (appMode === 'public') {
      set({
        appMode,
        workspaceMode: '3d-studio',
        selectedPart: null,
        brandingEditMode: false,
        brandingSurfacePickMode: false,
        selectedEnvObjectId: null,
        explodedView: 0,
      });
    } else {
      set({ appMode });
    }
  },

  setWorkspaceMode: (workspaceMode) => set({ workspaceMode }),

  updateTechnicalDrawing: (updater) => {
    const current = JSON.parse(
      JSON.stringify(get().technicalDrawing)
    ) as TechnicalDrawingSettings;
    set({ technicalDrawing: updater(current) });
  },

  updateDrawingTitleBlock: (patch) => {
    const current = get().technicalDrawing;
    set({
      technicalDrawing: {
        ...current,
        titleBlock: {
          ...current.titleBlock,
          ...patch,
        },
      },
    });
  },

  toggleExplodedComponentVisibility: (componentId) => {
    const current = get().technicalDrawing;
    const exists = current.hiddenExplodedIds.includes(componentId);
    set({
      technicalDrawing: {
        ...current,
        hiddenExplodedIds: exists
          ? current.hiddenExplodedIds.filter((id) => id !== componentId)
          : [...current.hiddenExplodedIds, componentId],
      },
    });
  },

  addManualAnnotation: (item) => {
    const current = get().technicalDrawing;
    const newItem: ManualAnnotationItem = {
      ...item,
      id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    set({
      technicalDrawing: {
        ...current,
        manualAnnotations: [...current.manualAnnotations, newItem],
      },
    });
  },

  updateManualAnnotation: (id, patch) => {
    const current = get().technicalDrawing;
    set({
      technicalDrawing: {
        ...current,
        manualAnnotations: current.manualAnnotations.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
      },
    });
  },

  removeManualAnnotation: (id) => {
    const current = get().technicalDrawing;
    set({
      technicalDrawing: {
        ...current,
        manualAnnotations: current.manualAnnotations.filter((a) => a.id !== id),
      },
    });
  },

  resetTechnicalDrawingSettings: () => {
    const name = get().config.projectName;
    set({
      technicalDrawing: createDefaultTechnicalDrawingSettings(name),
    });
  },
}));
