import { BrandingFinishPresetId } from '@/src/lib/branding/brandingMaterials';
import {
  BrandingExecutionStyle,
  BrandingFontCategory,
  BrandingQuickAlign,
} from '@/src/types/branding';
import {
  AppLanguage,
  ChairTypeId,
  HumanModelId,
  HumanPose,
  HumanPositionPreset,
} from '@/src/types/configurator';
import {
  CeilingStyleId,
  FloorMaterialId,
  InteriorObjectType,
  InteriorStyleId,
  OpeningType,
  RoomLightingPreset,
  WallMaterialId,
  WallSide,
} from '@/src/types/environment';
import {
  CountertopProfile,
  FacadePattern,
  LEDPosition,
  MaterialBrowserFilter,
  MaterialPresetId,
  ProductCategory,
  SidePanelShape,
  TexturePattern,
} from '@/src/types/furniture';
import { ManufacturingComponentCategory } from '@/src/types/technicalDrawing';

export function isRtlLanguage(lang: AppLanguage): boolean {
  return lang === 'fa' || lang === 'ar';
}

export interface TranslationSchema {
  brandName: string;
  brandSubtitle: string;
  languageName: string;
  dirLabel: string;
  header: {
    renameProjectHint: string;
    undo: string;
    redo: string;
    reset: string;
    resetTitle: string;
    saved: string;
    export: string;
    requestQuote: string;
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    workspaceSwitcherLabel: string;
    workspace3D: string;
    workspaceDrawings: string;
    workspace3DShort: string;
    workspaceDrawingsShort: string;
    publicView: string;
    adminStudio: string;
  };
  workspace: {
    collapseConfig: string;
    expandConfig: string;
    collapseProps: string;
    expandProps: string;
    configureTab: string;
    specsTab: string;
    configControlsDrawer: string;
    propsDimsDrawer: string;
    closeDrawer: string;
    mobileNav: {
      design: string;
      environment: string;
      branding: string;
      materials: string;
      lighting: string;
      scale: string;
      more: string;
    };
    mobileDesignTabs: {
      presets: string;
      dimensions: string;
      geometry: string;
      panels: string;
      sides: string;
      countertop: string;
      finishing: string;
    };
    drawerExpand: string;
    drawerCollapse: string;
    moreActions: string;
    projectActions: string;
    specsAndPartTab: string;
    lightingAndAccessories: string;
    accessoriesHeading: string;
    save: string;
  };
  viewport: {
    orbitHint: string;
    touchOrbitHint: string;
    dismissHint: string;
    edit: string;
    clearSelection: string;
    contextInterrupted: string;
    contextSuspended: string;
    restoreScene: string;
    dimW: string;
    dimH: string;
    dimD: string;
  };
  toolbar: {
    perspective3D: string;
    front: string;
    side: string;
    top: string;
    resetCamera: string;
    persp: string;
    ortho: string;
    toggleProjection: string;
    grid: string;
    toggleGrid: string;
    dims: string;
    toggleDims: string;
    gallery: string;
    showroom: string;
    toggleTheme: string;
    explode: string;
    toggleExplode: string;
    fitScene: string;
    furnitureView: string;
    toggleFraming: string;
  };
  sidebar: {
    configuration: string;
    facetsUnit: string;
    panelsUnit: string;
    gapUnit: string;
    asymShort: string;
    on: string;
    off: string;
    secPresets: string;
    secEnvironment: string;
    secBranding: string;
    secScaleEnvironment: string;
    secDimensions: string;
    secGeometry: string;
    secFrontPanels: string;
    secSidePanels: string;
    secCountertop: string;
    secMaterials: string;
    secLighting: string;
    secAccessories: string;
    secFinishing: string;
  };
  brandingPanel: {
    addTextLogo: string;
    uploadLogoImage: string;
    dragIn3D: string;
    pickSurfaceOnModel: string;
    dragModeHint: string;
    pickSurfaceHint: string;
    done: string;
    missingSurfaceWarning: string;
    reattachAll: string;
    emptyTitle: string;
    emptySubtitle: string;
    elementsList: string;
    hideElement: string;
    showElement: string;
    duplicate: string;
    delete: string;
    elementName: string;
    textContentGroup: string;
    textPlaceholder: string;
    textAlignment: string;
    fontSize: string;
    letterSpacing: string;
    lineSpacing: string;
    imageContentGroup: string;
    replaceImage: string;
    baseSize: string;
    imageOpacity: string;
    imageRenderMode: string;
    flatTexture: string;
    decalProjection: string;
    typographyGroup: string;
    uploadFont: string;
    fontCategories: Record<'all' | BrandingFontCategory, string>;
    executionStyleGroup: string;
    fabricationReadyBadge: string;
    visualPreviewBadge: string;
    styles: Record<BrandingExecutionStyle, string>;
    extrusionDepth: string;
    edgeBevel: string;
    darkerEtch: string;
    lighterEtch: string;
    ledColor: string;
    ledIntensity: string;
    haloSpread: string;
    finishMaterial: string;
    customColor: string;
    finishes: Record<BrandingFinishPresetId, string>;
    placementGroup: string;
    targetSurface: string;
    quickAlign: string;
    aligns: Record<BrandingQuickAlign, string>;
    posX: string;
    posY: string;
    surfaceOffset: string;
    rotation: string;
    scaleGroup: string;
    lockAspect: string;
    uniformScale: string;
    widthScale: string;
    heightScale: string;
    surfaceFrontPanel: string;
    surfaceSideLeft: string;
    surfaceSideRight: string;
    surfaceCountertop: string;
    surfaceCore: string;
    surfaceMissingTag: string;
    defaultTextName: string;
    defaultImageName: string;
    uploadFailed: string;
    fontUploadFailed: string;
  };
  scalePanel: {
    summaryOff: string;
    summaryHumanOnly: string;
    summaryChairsOnly: string;
    summaryBoth: string;
    groupHuman: string;
    showHuman: string;
    humanModel: string;
    humanModels: Record<HumanModelId, string>;
    pose: string;
    poses: Record<HumanPose, string>;
    position: string;
    positions: Record<HumanPositionPreset, string>;
    height: string;
    seatedApproxNote: string;
    offsetX: string;
    offsetZ: string;
    rotation: string;
    resetHuman: string;
    groupChairs: string;
    showChairs: string;
    chairType: string;
    chairTypes: Record<ChairTypeId, string>;
    chairCount: string;
    chairOffsetX: string;
    chairOffsetZ: string;
    chairRotation: string;
    resetChairs: string;
    groupDimensions: string;
    showGuides: string;
    showHumanHeight: string;
    showFurnitureDims: string;
    showErgoGuides: string;
    ergoDisclaimer: string;
    measurementUnit: string;
    ergoStandingCounter: string;
    ergoDeskTable: string;
    ergoCoffeeTable: string;
    ergoChairSeat: string;
    humanBadge: string;
    seatedBadge: string;
    seatLabel: string;
    countertopLabel: string;
    groupScene: string;
    showGrid: string;
    showFloor: string;
    showShadows: string;
    fitEntireScene: string;
    furnitureOnlyView: string;
  };
  presetsPanel: {
    searchPlaceholder: string;
    clearSearch: string;
    all: string;
    reception: string;
    retail: string;
    desk: string;
    table: string;
    showingCount: string;
    clickToLoad: string;
    noMatches: string;
    active: string;
    select: string;
  };
  dimensionsPanel: {
    width: string;
    height: string;
    depth: string;
    baseHeight: string;
  };
  geometryPanel: {
    foldTessellation: string;
    origamiPlanes: string;
    crystallineFacets: string;
    facadePattern: string;
    zigzag: string;
    wave: string;
    modular: string;
    asymmetry: string;
    frontRake: string;
    cornerBevel: string;
  };
  frontPanelsPanel: {
    facetCount: string;
    foldAngle: string;
    reliefDepth: string;
    selectIndividual: string;
    clearCustom: string;
  };
  sidePanelsPanel: {
    wingProfile: string;
    wingAngle: string;
    shapes: Record<SidePanelShape, string>;
  };
  countertopPanel: {
    topProfile: string;
    slabThickness: string;
    frontOverhang: string;
    profiles: Record<CountertopProfile, string>;
  };
  materialsPanel: {
    targetComponent: string;
    targets: {
      primaryFacade: string;
      accentFacade: string;
      countertop: string;
      sidePanels: string;
      base: string;
      core: string;
    };
    accentDistribution: string;
    accentNone: string;
    accentHero: string;
    accentAlt: string;
    accentCluster: string;
    anchorPanel: string;
    materialLibrary: string;
    categories: Record<MaterialBrowserFilter, string>;
    advancedControls: string;
    surfaceColor: string;
    metallic: string;
    roughness: string;
    reflectivity: string;
    clearcoat: string;
    textureScale: string;
    textureIntensity: string;
    surfaceTexture: string;
    textures: Record<TexturePattern, string>;
  };
  lightingPanel: {
    integratedLed: string;
    ledPlacement: string;
    positions: Record<LEDPosition, string>;
    colorTemp: string;
    warmWhite: string;
    neutralWhite: string;
    coolWhite: string;
    rgbColor: string;
    intensity: string;
    stripWidth: string;
  };
  accessoriesPanel: {
    transactionRiser: string;
    transactionRiserHint: string;
    riserElevation: string;
    bagShelf: string;
    bagShelfHint: string;
    displayVitrine: string;
    displayVitrineHint: string;
    storagePedestal: string;
    storagePedestalHint: string;
    cableGrommet: string;
    cableGrommetHint: string;
  };
  finishingPanel: {
    seamGap: string;
    shadowTrim: string;
    levelingFeet: string;
    chamferPolish: string;
  };
  propertiesSidebar: {
    title: string;
    selectedComponent: string;
    clearSelection: string;
    panelZOffset: string;
    panelPitchTilt: string;
    resetPanelOverride: string;
    assignSurfaceMaterial: string;
    customTint: string;
    customFinish: string;
    emptySelectionHint: string;
    overallEnvelope: string;
    width: string;
    height: string;
    depth: string;
    facadeClearHeight: string;
    estWeight: string;
    countertopAndBase: string;
    countertopSpan: string;
    slabThickness: string;
    basePlinth: string;
    plinthHeight: string;
    totalFacetArea: string;
    materialSchedule: string;
    primary: string;
    accent: string;
    countertop: string;
    ledStrip: string;
    disabled: string;
    panelSchedule: string;
    pcs: string;
    accentBadge: string;
  };
  parts: {
    frontFacetPrefix: string;
    countertopSlab: string;
    leftWing: string;
    rightWing: string;
    basePlinth: string;
    innerCarcass: string;
  };
  categories: Record<ProductCategory, string>;
  units: {
    cm: string;
    mm: string;
    m: string;
    kg: string;
    m2: string;
    deg: string;
  };
  savedModal: {
    title: string;
    subtitle: string;
    close: string;
    saveAs: string;
    projectNamePlaceholder: string;
    saveBtn: string;
    savedToast: string;
    emptyState: string;
    facetsLabel: string;
    load: string;
    duplicate: string;
    delete: string;
    importJson: string;
    invalidJson: string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    close: string;
    previewUnavailable: string;
    specSubtitle: string;
    frontFacets: string;
    panelsWord: string;
    primaryFinish: string;
    accentFinish: string;
    countertop: string;
    ledIllumination: string;
    none: string;
    estWeight: string;
    printSpec: string;
    exportJson: string;
    downloadPng: string;
    brandingSchedule: string;
    brandingSurface: string;
    brandingStyle: string;
    brandingSize: string;
    openTechDrawings: string;
  };
  quoteModal: {
    title: string;
    subtitle: string;
    close: string;
    preparedTitle: string;
    preparedTextA: string;
    preparedTextB: string;
    preparedTextC: string;
    returnBtn: string;
    previewCaptured: string;
    dimensionsLabel: string;
    panelConfigLabel: string;
    foldWord: string;
    sidesWord: string;
    primaryMaterial: string;
    accentMaterial: string;
    countertop: string;
    ledLighting: string;
    disabled: string;
    accessoriesTrim: string;
    standardShell: string;
    brandingSummary: string;
    noBranding: string;
    customerName: string;
    customerPlaceholder: string;
    company: string;
    companyPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    notes: string;
    notesPlaceholder: string;
    validationError: string;
    cancel: string;
    submit: string;
    submitting: string;
    riserItem: string;
    grommetItem: string;
    bagShelfItem: string;
    pedestalItem: string;
  };
  materials: Record<Exclude<MaterialPresetId, 'custom'>, string>;
  presets: Record<string, { name: string; subtitle: string }>;
  facadePatterns: Record<FacadePattern, string>;
  environmentPanel: {
    studioDefault: string;
    studioDefaultDesc: string;
    roomEnvironment: string;
    resetRoom: string;
    resetRoomShort: string;
    enableRoomPrompt: string;
    roomFitWarningTitle: string;
    roomFitOverflowDesc: string;
    roomFitBoundaryDesc: string;
    subPresets: string;
    subDimensions: string;
    subArchitecture: string;
    subStyle: string;
    subSurfaces: string;
    subLighting: string;
    subObjects: string;
    subPlacement: string;
    subCamera: string;
    searchPlaceholder: string;
    catAll: string;
    catResidentialOffice: string;
    catCommercialRetail: string;
    defaultTag: string;
    objectsUnit: string;
    noPresetsFound: string;
    roomWidth: string;
    roomLength: string;
    ceilingHeight: string;
    wallThickness: string;
    syncFloorToRoom: string;
    floorWidth: string;
    floorLength: string;
    openWallsTitle: string;
    openWallsHint: string;
    wallNames: Record<WallSide | 'ceiling', string>;
    ceilingStyle: string;
    ceilingColor: string;
    ceilingAccent: string;
    ceilingStyles: Record<CeilingStyleId, string>;
    openingsTitle: string;
    openingTypes: Record<OpeningType, string>;
    openingWidth: string;
    openingHeight: string;
    openingOffset: string;
    sillHeight: string;
    removeOpening: string;
    noOpenings: string;
    styleNote: string;
    styles: Record<InteriorStyleId, string>;
    wallFinish: string;
    wallMaterials: Record<WallMaterialId, string>;
    wallColor: string;
    accentWallColor: string;
    accentWallSide: string;
    floorFinish: string;
    floorMaterials: Record<FloorMaterialId, string>;
    floorColor: string;
    skirtingColor: string;
    tilePlankScale: string;
    floorRoughness: string;
    lightingPresets: Record<RoomLightingPreset, string>;
    lightIntensity: string;
    colorTemp: string;
    sunIntensity: string;
    sunAzimuth: string;
    sunElevation: string;
    ambientIllumination: string;
    shadowSoftness: string;
    exposure: string;
    addInteriorObject: string;
    sceneObjectsList: string;
    hideObject: string;
    showObject: string;
    duplicateObject: string;
    removeObject: string;
    noObjects: string;
    objectTypes: Record<InteriorObjectType, string>;
    posX: string;
    posZ: string;
    rotationY: string;
    objectScale: string;
    centerInRoom: string;
    resetPlacement: string;
    showFloorGrid: string;
    showRoomGuides: string;
    framingModeLabel: string;
    focusOnFurniture: string;
    showEntireRoom: string;
    cameraPresetsLabel: string;
    camThreeQuarter: string;
    camRoomOverview: string;
    presetNames: Record<string, string>;
  };
  technicalDrawings: {
    tabs: {
      orthographic: string;
      component: string;
      exploded: string;
      bom: string;
      documentation: string;
    };
    sidebarTabs: {
      sheet: string;
      annotations: string;
      titleBlock: string;
      export: string;
    };
    controls: {
      settingsBtn: string;
      units: string;
      paperFormat: string;
      landscape: string;
      portrait: string;
      scale: string;
      autoScale: string;
      manualScale: string;
      projectionStandard: string;
      thirdAngle: string;
      firstAngle: string;
      showDimensions: string;
      showHiddenLines: string;
      isometricWireframe: string;
      verifiedEnvelope: string;
      componentsCount: string;
    };
    annotations: {
      description: string;
      targetView: string;
      views: Record<'front' | 'side' | 'top', string>;
      kind: string;
      kinds: Record<'horizontal' | 'vertical' | 'aligned' | 'leader', string>;
      customLabel: string;
      labelPlaceholder: string;
      pickPointsBtn: string;
      clickFirstPoint: string;
      clickSecondPoint: string;
      pickHint: string;
      cancel: string;
      listTitle: string;
      empty: string;
      remove: string;
      autoMeasuredPlaceholder: string;
      offset: string;
    };
    titleBlock: {
      company: string;
      product: string;
      drawingTitle: string;
      drawingNumber: string;
      revision: string;
      date: string;
      drawnBy: string;
      generalNotes: string;
    };
    export: {
      sectionsTitle: string;
      secMain: string;
      secComponents: string;
      secExploded: string;
      secBom: string;
      vectorNote: string;
      resetSettings: string;
      exportPdfBtn: string;
      exportPdfShort: string;
      exportingBtn: string;
    };
    viewer: {
      zoomIn: string;
      zoomOut: string;
      fitSheet: string;
    };
    components: {
      registryTitle: string;
      thickness: string;
      unspecified: string;
      material: string;
      finish: string;
      area: string;
      bendsLabel: string;
    };
    componentCategories: Record<ManufacturingComponentCategory, string>;
    exploded: {
      spacingLabel: string;
      limitationNotice: string;
      hidePart: string;
      showPart: string;
    };
    bom: {
      title: string;
      subtitle: string;
      groupAll: string;
      groupCategory: string;
      groupMaterial: string;
      colId: string;
      colName: string;
      colCategory: string;
      colQty: string;
      colDims: string;
      colThickness: string;
      colMaterial: string;
      colArea: string;
      colNotes: string;
      materialScheduleTitle: string;
      thicknessScheduleTitle: string;
      pcs: string;
    };
    docs: {
      userNotesTitle: string;
      userNotesHint: string;
      userNotesPlaceholder: string;
      verifiedTitle: string;
      userDefinedTitle: string;
      unavailableTitle: string;
      ledTitle: string;
      ledPlacement: string;
      ledStripWidth: string;
      ledEstLength: string;
      ledElectrical: string;
      ledDisabled: string;
      brandingTitle: string;
      noBranding: string;
    };
  };
  publicView: {
    tabs: {
      models: string;
      size: string;
      scene: string;
      light: string;
    };
    modelsTitle: string;
    sizeTitle: string;
    resetSize: string;
    unitLabel: string;
    personTitle: string;
    showPerson: string;
    personType: string;
    personMale: string;
    personFemale: string;
    personSeated: string;
    personPosition: string;
    posLeft: string;
    posFront: string;
    posRight: string;
    posBehind: string;
    personHeight: string;
    roomTitle: string;
    simpleStudio: string;
    roomAll: string;
    roomOffice: string;
    roomRetail: string;
    studioMoodTitle: string;
    darkGallery: string;
    warmShowroom: string;
    roomLightTitle: string;
    roomBrightness: string;
    counterLedTitle: string;
    counterLedToggle: string;
    ledBrightness: string;
    orbitHint: string;
    resetView: string;
    view3D: string;
    viewFront: string;
    viewSide: string;
    showRuler: string;
    openControls: string;
    closeControls: string;
    showingModels: string;
    prevModel: string;
    nextModel: string;
    hidePanel: string;
    showPanel: string;
    proportionGuide: string;
    atelierTagline: string;
    tourButton: string;
    tour: {
      skip: string;
      prev: string;
      next: string;
      finish: string;
      steps: Array<{ title: string; description: string }>;
    };
  };
}

const EN: TranslationSchema = {
  brandName: 'METAL SIGN',
  brandSubtitle: '3D Polygonal Metal Furniture Studio',
  languageName: 'English',
  dirLabel: 'LTR',
  header: {
    renameProjectHint: 'Click to rename project',
    undo: 'Undo',
    redo: 'Redo',
    reset: 'Reset',
    resetTitle: 'Reset to preset defaults',
    saved: 'Saved',
    export: 'Export',
    requestQuote: 'Request Quote',
    language: 'Language',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    workspaceSwitcherLabel: 'Workspace Mode',
    workspace3D: '3D Studio',
    workspaceDrawings: 'Technical Drawings',
    workspace3DShort: '3D',
    workspaceDrawingsShort: 'CAD',
    publicView: 'Public View',
    adminStudio: 'Admin Studio',
  },
  workspace: {
    collapseConfig: 'Collapse Configuration',
    expandConfig: 'Expand Configuration',
    collapseProps: 'Collapse Properties',
    expandProps: 'Expand Properties',
    configureTab: 'Configure',
    specsTab: 'Specs & Part',
    configControlsDrawer: 'Configuration Controls',
    propsDimsDrawer: 'Properties & Dimensions',
    closeDrawer: 'Close drawer',
    mobileNav: {
      design: 'Design',
      branding: 'Branding',
      materials: 'Materials',
      lighting: 'Lighting',
      scale: 'Scale',
      environment: 'Room',
      more: 'More',
    },
    mobileDesignTabs: {
      presets: 'Presets',
      dimensions: 'Size',
      geometry: 'Geometry',
      panels: 'Front',
      sides: 'Sides',
      countertop: 'Top',
      finishing: 'Finish',
    },
    drawerExpand: 'Expand sheet',
    drawerCollapse: 'Compact sheet',
    moreActions: 'More actions',
    projectActions: 'Project & Studio Actions',
    specsAndPartTab: 'Specs, Dimensions & Selected Part',
    lightingAndAccessories: 'Lighting & Accessories',
    accessoriesHeading: 'Accessories & Hardware',
    save: 'Save',
  },
  viewport: {
    orbitHint: 'Orbit: Drag · Zoom: Scroll · Select: Click Panel',
    touchOrbitHint: 'Drag to rotate · Pinch to zoom',
    dismissHint: 'Dismiss hint',
    edit: 'Edit',
    clearSelection: 'Clear selection',
    contextInterrupted: '3D Viewport Context Interrupted',
    contextSuspended: 'The WebGL graphics context was temporarily suspended by the browser.',
    restoreScene: 'Restore 3D Scene',
    dimW: 'W',
    dimH: 'H',
    dimD: 'D',
  },
  toolbar: {
    perspective3D: '3D',
    front: 'Front',
    side: 'Side',
    top: 'Top',
    resetCamera: 'Reset Camera',
    persp: 'Persp',
    ortho: 'Ortho',
    toggleProjection: 'Toggle Perspective / Orthographic Projection',
    grid: 'Grid',
    toggleGrid: 'Toggle Studio Floor Grid',
    dims: 'Dims',
    toggleDims: 'Toggle 3D Dimensions',
    gallery: 'Gallery',
    showroom: 'Showroom',
    toggleTheme: 'Toggle Studio Environment',
    explode: 'Explode',
    toggleExplode: 'Toggle Exploded Assembly View',
    fitScene: 'Fit Scene',
    furnitureView: 'Furniture',
    toggleFraming: 'Switch between Fit Entire Scene and Furniture Only View',
  },
  sidebar: {
    configuration: 'Configuration',
    facetsUnit: 'Facets',
    panelsUnit: 'panels',
    gapUnit: 'gap',
    asymShort: 'asym',
    on: 'On',
    off: 'Off',
    secPresets: '1. Product Presets',
    secEnvironment: 'Environment',
    secBranding: 'Logo & Branding',
    secScaleEnvironment: 'Scale & Environment',
    secDimensions: '2. Dimensions',
    secGeometry: '3. Main Geometry',
    secFrontPanels: '4. Front Panels',
    secSidePanels: '5. Side Panels',
    secCountertop: '6. Countertop',
    secMaterials: '7. Materials',
    secLighting: '8. LED Lighting',
    secAccessories: '9. Accessories',
    secFinishing: '10. Finishing Details',
  },
  brandingPanel: {
    addTextLogo: 'Add Text Logo',
    uploadLogoImage: 'Upload Logo Image',
    dragIn3D: 'Edit / Drag in 3D',
    pickSurfaceOnModel: 'Pick Surface',
    dragModeHint: 'Drag logo directly on the furniture surface',
    pickSurfaceHint: 'Click a highlighted surface to place logo',
    done: 'Done',
    missingSurfaceWarning:
      'One or more branding elements target a surface hidden by recent geometry changes.',
    reattachAll: 'Reattach to Active Surface',
    emptyTitle: 'No Branding Added Yet',
    emptySubtitle:
      'Add bespoke 3D metal lettering, backlit signage, or upload your PNG/SVG logo.',
    elementsList: 'Branding Elements',
    hideElement: 'Hide logo',
    showElement: 'Show logo',
    duplicate: 'Duplicate logo',
    delete: 'Delete logo',
    elementName: 'Element Label',
    textContentGroup: 'Text Content',
    textPlaceholder: 'Enter brand name or signage text...',
    textAlignment: 'Text Alignment',
    fontSize: 'Letter Size',
    letterSpacing: 'Letter Spacing',
    lineSpacing: 'Line Spacing',
    imageContentGroup: 'Logo Artwork',
    replaceImage: 'Replace File',
    baseSize: 'Logo Width',
    imageOpacity: 'Opacity',
    imageRenderMode: 'Projection Mode',
    flatTexture: 'Flat Graphic',
    decalProjection: 'Decal Wrap',
    typographyGroup: 'Typography',
    uploadFont: 'Upload Font',
    fontCategories: {
      all: 'All',
      'geometric-sans': 'Geometric',
      'modern-sans': 'Modern Sans',
      'elegant-serif': 'Serif',
      industrial: 'Industrial',
      minimal: 'Minimal',
      display: 'Display',
      custom: 'Custom',
    },
    executionStyleGroup: 'Logo Execution Style',
    fabricationReadyBadge: 'Fabrication-Ready',
    visualPreviewBadge: 'Visual Preview',
    styles: {
      'flat-vinyl': 'Flat Printed / Vinyl',
      engraved: 'Engraved / Etched',
      'raised-3d': 'Raised 3D Letters',
      'metallic-3d': 'Metallic 3D Letters',
      backlit: 'Backlit LED Halo',
      stencil: 'Stencil / Cutout',
    },
    extrusionDepth: 'Extrusion Depth',
    edgeBevel: 'Edge Bevel',
    darkerEtch: 'Darker Etch',
    lighterEtch: 'Lighter Etch',
    ledColor: 'Halo LED Color',
    ledIntensity: 'Halo Intensity',
    haloSpread: 'Halo Spread',
    finishMaterial: 'Signage Finish',
    customColor: 'Custom Color',
    finishes: {
      'champagne-gold': 'Gold',
      'brushed-silver': 'Brushed',
      'polished-silver': 'Chrome',
      bronze: 'Bronze',
      copper: 'Copper',
      gunmetal: 'Gunmetal',
      'matte-black': 'Black',
      'matte-white': 'White',
    },
    placementGroup: 'Surface & Placement',
    targetSurface: 'Attached Surface',
    quickAlign: 'Quick Align',
    aligns: {
      center: 'Center',
      'top-center': 'Top',
      'bottom-center': 'Bottom',
      left: 'Left',
      right: 'Right',
    },
    posX: 'Offset X',
    posY: 'Offset Y',
    surfaceOffset: 'Standoff',
    rotation: 'Rotation',
    scaleGroup: 'Scale & Proportion',
    lockAspect: 'Lock Ratio',
    uniformScale: 'Uniform Scale',
    widthScale: 'Width Scale',
    heightScale: 'Height Scale',
    surfaceFrontPanel: 'Front Panel',
    surfaceSideLeft: 'Left Side Panel',
    surfaceSideRight: 'Right Side Panel',
    surfaceCountertop: 'Countertop Surface',
    surfaceCore: 'Front Structural Apron',
    surfaceMissingTag: 'Detached',
    defaultTextName: 'Text Logo',
    defaultImageName: 'Uploaded Logo',
    uploadFailed: 'Could not load image file.',
    fontUploadFailed: 'Could not load custom font.',
  },
  scalePanel: {
    summaryOff: 'Off',
    summaryHumanOnly: 'Human',
    summaryChairsOnly: '{count} Chairs',
    summaryBoth: 'Human + {count} Chairs',
    groupHuman: 'Human Reference',
    showHuman: 'Show Human Reference',
    humanModel: 'Reference Model',
    humanModels: {
      'standing-male': 'Standing Adult Male',
      'standing-female': 'Standing Adult Female',
      'seated-adult': 'Seated Adult',
      'standing-silhouette': 'Neutral Standing Silhouette',
      'seated-silhouette': 'Neutral Seated Silhouette',
    },
    pose: 'Posture',
    poses: {
      standing: 'Standing',
      seated: 'Seated',
    },
    position: 'Placement Side',
    positions: {
      'front-left': 'Front Left',
      'front-center': 'Front Center',
      'front-right': 'Front Right',
      'left-side': 'Left Side',
      'right-side': 'Right Side',
      behind: 'Behind',
    },
    height: 'Reference Height',
    seatedApproxNote: 'Illustrative stature (~90 cm seated body height)',
    offsetX: 'Move Left / Right',
    offsetZ: 'Move Front / Back',
    rotation: 'Rotate Human',
    resetHuman: 'Reset Position',
    groupChairs: 'Chairs',
    showChairs: 'Show Reference Chairs',
    chairType: 'Chair Style',
    chairTypes: {
      'modern-office-chair': 'Modern Office Chair',
      'minimalist-visitor-chair': 'Minimalist Visitor Chair',
      'executive-office-chair': 'Executive Office Chair',
      'bar-stool': 'Bar Stool',
      'dining-chair': 'Dining Chair',
      'modern-counter-stool': 'Modern Counter Stool',
    },
    chairCount: 'Number of Chairs',
    chairOffsetX: 'Chair Shift X',
    chairOffsetZ: 'Chair Shift Z',
    chairRotation: 'Rotate Chairs',
    resetChairs: 'Reset Chair Placement',
    groupDimensions: 'Dimensions & Guides',
    showGuides: 'Show Dimension Guides',
    showHumanHeight: 'Show Human Height',
    showFurnitureDims: 'Show Furniture Measurements',
    showErgoGuides: 'Ergonomic Guidelines',
    ergoDisclaimer: 'Reference markers only — never alter furniture dimensions.',
    measurementUnit: 'Measurement Units',
    ergoStandingCounter: 'Ref Standing Counter',
    ergoDeskTable: 'Ref Desk / Dining',
    ergoCoffeeTable: 'Ref Coffee Table',
    ergoChairSeat: 'Ref Seat Height',
    humanBadge: 'Person',
    seatedBadge: 'Seated',
    seatLabel: 'Seat',
    countertopLabel: 'Top',
    groupScene: 'Scene & Framing',
    showGrid: 'Show Ground Grid',
    showFloor: 'Show Studio Floor',
    showShadows: 'Show Shadows',
    fitEntireScene: 'Fit Entire Scene',
    furnitureOnlyView: 'Furniture Only View',
  },
  presetsPanel: {
    searchPlaceholder: 'Search 20 furniture presets...',
    clearSearch: 'Clear search',
    all: 'All',
    reception: 'Reception',
    retail: 'Retail',
    desk: 'Desk',
    table: 'Table',
    showingCount: 'Showing {shown} of {total} designs',
    clickToLoad: 'Click to load into 3D',
    noMatches: 'No presets match "{query}".',
    active: 'Active',
    select: 'Select',
  },
  dimensionsPanel: {
    width: 'Overall Width',
    height: 'Overall Height',
    depth: 'Overall Depth',
    baseHeight: 'Base Plinth Height',
  },
  geometryPanel: {
    foldTessellation: 'Fold Tessellation',
    origamiPlanes: 'Origami Planes',
    crystallineFacets: 'Crystalline Facets',
    facadePattern: 'Facade Pattern',
    zigzag: 'Zigzag',
    wave: 'Wave',
    modular: 'Modular',
    asymmetry: 'Architectural Asymmetry',
    frontRake: 'Facade Rake Angle',
    cornerBevel: 'Corner Bevel Intensity',
  },
  frontPanelsPanel: {
    facetCount: 'Front Facet Count',
    foldAngle: 'Facet Fold Angle',
    reliefDepth: 'Panel Relief Depth',
    selectIndividual: 'Select Individual Panel',
    clearCustom: 'Clear {count} custom',
  },
  sidePanelsPanel: {
    wingProfile: 'Side Wing Profile',
    wingAngle: 'Side Wing Angle',
    shapes: {
      faceted: 'Faceted',
      angular: 'Angular',
      tapered: 'Tapered',
      vertical: 'Vertical',
      open: 'Open',
    },
  },
  countertopPanel: {
    topProfile: 'Top Profile',
    slabThickness: 'Slab Thickness',
    frontOverhang: 'Front Overhang',
    profiles: {
      chamfered: 'Chamfered',
      straight: 'Straight',
      polygonal: 'Polygonal',
      hexagonal: 'Hexagonal',
      octagonal: 'Octagonal',
    },
  },
  materialsPanel: {
    targetComponent: 'Target Component',
    targets: {
      primaryFacade: 'Primary Facade',
      accentFacade: 'Accent Facets',
      countertop: 'Countertop',
      sidePanels: 'Side Wings',
      base: 'Base Plinth',
      core: 'Inner Core',
    },
    accentDistribution: 'Accent Distribution',
    accentNone: 'None',
    accentHero: 'Hero',
    accentAlt: 'Alt',
    accentCluster: 'Cluster',
    anchorPanel: 'Anchor Panel #',
    materialLibrary: 'Material Library',
    categories: {
      all: 'All Materials',
      metal: 'Metal',
      'painted-metal': 'Painted Metal',
      wood: 'Wood',
      stone: 'Stone',
      custom: 'Custom',
    },
    advancedControls: 'Advanced Material Controls',
    surfaceColor: 'Base Color',
    metallic: 'Metalness',
    roughness: 'Roughness',
    reflectivity: 'Reflectivity',
    clearcoat: 'Clearcoat',
    textureScale: 'Texture Scale',
    textureIntensity: 'Texture Intensity',
    surfaceTexture: 'Surface Texture',
    textures: {
      none: 'Smooth',
      'brushed-metal': 'Brushed Metal',
      'powder-coat': 'Powder Coat',
      'wood-grain': 'Wood Grain',
      'marble-vein': 'Marble Vein',
      'granite-speckle': 'Granite Flecks',
      'travertine-pores': 'Travertine Pores',
      'concrete-mineral': 'Concrete Mineral',
    },
  },
  lightingPanel: {
    integratedLed: 'Integrated LED Strip',
    ledPlacement: 'LED Placement',
    positions: {
      'under-base': 'Under Base',
      'under-counter': 'Under Counter',
      'base-and-counter': 'Base + Counter',
      'panel-seams': 'Panel Seams',
    },
    colorTemp: 'Color Temperature',
    warmWhite: 'Warm 3000K',
    neutralWhite: 'Neutral 4000K',
    coolWhite: 'Cool 6000K',
    rgbColor: 'RGB Light Color',
    intensity: 'LED Intensity',
    stripWidth: 'LED Strip Width',
  },
  accessoriesPanel: {
    transactionRiser: 'Transaction Riser Shelf',
    transactionRiserHint: 'Elevated guest counter overhang',
    riserElevation: 'Riser Elevation',
    bagShelf: 'Visitor Bag Ledge',
    bagShelfHint: 'Cantilevered front folded steel shelf',
    displayVitrine: 'Display Vitrine Well',
    displayVitrineHint: 'Recessed showcase tray under glass top',
    storagePedestal: 'Staff Storage Pedestal',
    storagePedestalHint: '3-drawer steel cabinet module',
    cableGrommet: 'Machined Cable Grommet',
    cableGrommetHint: 'Flush anodized power pass-through',
  },
  finishingPanel: {
    seamGap: 'Panel Reveal Seam Gap',
    shadowTrim: 'Recessed Seam Shadow Trim',
    levelingFeet: 'Machined Leveling Feet',
    chamferPolish: 'Polished Chamfer Clearcoat',
  },
  propertiesSidebar: {
    title: 'Properties & Specs',
    selectedComponent: 'Selected Component',
    clearSelection: 'Clear selection',
    panelZOffset: 'Panel Z-Offset',
    panelPitchTilt: 'Panel Pitch Tilt',
    resetPanelOverride: 'Reset Panel Override',
    assignSurfaceMaterial: 'Assign Surface Material',
    customTint: 'Custom Tint',
    customFinish: 'Custom Finish',
    emptySelectionHint:
      'Click any polygonal panel, countertop, side wing, or plinth in the 3D viewport to inspect and customize it individually.',
    overallEnvelope: 'Overall Envelope',
    width: 'Width',
    height: 'Height',
    depth: 'Depth',
    facadeClearHeight: 'Facade Clear Height',
    estWeight: 'Est. Weight',
    countertopAndBase: 'Countertop & Base',
    countertopSpan: 'Countertop Span',
    slabThickness: 'Slab Thickness',
    basePlinth: 'Base Plinth',
    plinthHeight: 'Plinth Height',
    totalFacetArea: 'Total Facet Area',
    materialSchedule: 'Material Schedule',
    primary: 'Primary',
    accent: 'Accent',
    countertop: 'Countertop',
    ledStrip: 'LED Strip',
    disabled: 'Disabled',
    panelSchedule: 'Polygonal Panel Schedule',
    pcs: 'pcs',
    accentBadge: 'Accent',
  },
  parts: {
    frontFacetPrefix: 'Front Facet F-',
    countertopSlab: 'Countertop Slab',
    leftWing: 'Left Side Wing',
    rightWing: 'Right Side Wing',
    basePlinth: 'Structural Base Plinth',
    innerCarcass: 'Inner Structural Carcass',
  },
  categories: {
    'reception-desk': 'Reception Desk',
    'office-counter': 'Office Counter',
    'retail-counter': 'Retail Counter',
    'office-desk': 'Office Desk',
    'polygonal-table': 'Polygonal Table',
    custom: 'Custom Geometry',
  },
  units: {
    cm: 'cm',
    mm: 'mm',
    m: 'm',
    kg: 'kg',
    m2: 'm²',
    deg: '°',
  },
  savedModal: {
    title: 'Saved Designs & Project Files',
    subtitle: 'Save locally in browser storage, duplicate variants, or import JSON.',
    close: 'Close saved designs',
    saveAs: 'Save Current Design As',
    projectNamePlaceholder: 'Project name...',
    saveBtn: 'Save Design',
    savedToast: 'Saved "{name}" locally.',
    emptyState:
      'No saved designs yet. Save your current configuration above to build your library.',
    facetsLabel: 'facets',
    load: 'Load',
    duplicate: 'Duplicate design',
    delete: 'Delete design',
    importJson: 'Import JSON',
    invalidJson: 'Invalid configuration JSON file.',
  },
  exportModal: {
    title: 'Export Design & Technical Specification',
    subtitle: 'Download 3D PNG preview, JSON geometry blueprint, or printable spec sheet.',
    close: 'Close export dialog',
    previewUnavailable: '3D Preview Snapshot Unavailable',
    specSubtitle: 'Architectural Specification',
    frontFacets: 'Front Facets',
    panelsWord: 'panels',
    primaryFinish: 'Primary Finish',
    accentFinish: 'Accent Finish',
    countertop: 'Countertop',
    ledIllumination: 'LED Illumination',
    none: 'None',
    estWeight: 'Est. Fabrication Weight',
    printSpec: 'Print Spec Sheet',
    exportJson: 'Export JSON',
    downloadPng: 'Download PNG',
    brandingSchedule: 'Custom Logo & Branding Schedule',
    brandingSurface: 'Surface',
    brandingStyle: 'Style',
    brandingSize: 'Size / Depth',
    openTechDrawings: 'Technical Drawings / PDF',
  },
  quoteModal: {
    title: 'Request Fabrication Quotation',
    subtitle: 'Review your bespoke polygonal specification and submit for engineering pricing.',
    close: 'Close quote modal',
    preparedTitle: 'Quotation Specification Prepared',
    preparedTextA: 'Your configuration for',
    preparedTextB: 'has been logged under reference',
    preparedTextC:
      'Our fabrication team will review tolerances and respond with a custom quote.',
    returnBtn: 'Return to Configurator',
    previewCaptured: '3D Preview Captured',
    dimensionsLabel: 'Dimensions (W×H×D)',
    panelConfigLabel: 'Panel Configuration',
    foldWord: 'fold',
    sidesWord: 'sides',
    primaryMaterial: 'Primary Material',
    accentMaterial: 'Accent Material',
    countertop: 'Countertop',
    ledLighting: 'LED Lighting',
    disabled: 'Disabled',
    accessoriesTrim: 'Accessories & Trim',
    standardShell: 'Standard shell',
    brandingSummary: 'Custom Branding',
    noBranding: 'No custom signage',
    customerName: 'Customer Name *',
    customerPlaceholder: 'Alex Mercer',
    company: 'Studio / Company (Optional)',
    companyPlaceholder: 'Mercer Architecture Group',
    phone: 'Phone Number *',
    phonePlaceholder: '+1 (555) 234-5678',
    email: 'Email Address *',
    emailPlaceholder: 'alex@studio.com',
    notes: 'Additional Notes & Site Requirements',
    notesPlaceholder: 'Delivery access, custom cable cutouts, timeline, or finish samples...',
    validationError: 'Please enter your name, email address, and phone number.',
    cancel: 'Cancel',
    submit: 'Submit Quote Request',
    submitting: 'Submitting...',
    riserItem: 'Transaction Riser (+{h} cm)',
    grommetItem: 'Machined Cable Grommet',
    bagShelfItem: 'Visitor Bag Ledge',
    pedestalItem: '3-Drawer Storage Pedestal',
  },
  materials: {
    'matte-black-metal': 'Matte Black Powder Coat',
    'satin-black': 'Satin Black',
    'graphite-metal': 'Textured Graphite',
    'brushed-stainless': 'Brushed Stainless Steel',
    'polished-stainless': 'Polished Stainless Steel',
    'brushed-gold': 'Champagne Gold',
    'bronze-metal': 'Brushed Bronze',
    'copper-metal': 'Copper',
    'anodized-aluminum': 'Anodized Aluminum',
    gunmetal: 'Gunmetal',
    'matte-white-metal': 'Matte White Powder Coat',
    'warm-ivory': 'Warm Ivory',
    'architectural-beige': 'Architectural Beige',
    'deep-forest-green': 'Deep Forest Green',
    'deep-navy': 'Deep Navy',
    terracotta: 'Terracotta',
    'natural-wood': 'Natural Oak',
    'dark-wood': 'Dark Walnut',
    'smoked-oak': 'Smoked Oak',
    'american-walnut': 'American Walnut',
    'natural-ash': 'Natural Ash',
    'dark-wenge': 'Dark Wenge',
    'carrara-marble': 'Carrara Marble',
    marble: 'Nero Marquina Marble',
    'black-granite': 'Black Granite',
    travertine: 'Travertine',
    concrete: 'Architectural Concrete',
    'dark-engineered-stone': 'Dark Engineered Stone',
    'tempered-glass': 'Smoked Tempered Glass',
  },
  presets: {
    'obsidian-reception': {
      name: 'Obsidian Reception',
      subtitle: 'Matte black folded steel with deep asymmetric facets and warm plinth LED',
    },
    'arctic-reception': {
      name: 'Arctic Reception',
      subtitle: 'Matte white architectural shell with crisp minimalist bevels and neutral light',
    },
    'royal-facet': {
      name: 'Royal Facet',
      subtitle: 'Matte black & brushed bronze multi-layered crystalline facade with warm crown glow',
    },
    'titanium-edge': {
      name: 'Titanium Edge',
      subtitle: 'Brushed metallic steel planes with sharp chamfered profile and cool LED rim',
    },
    'dynamic-wave': {
      name: 'Dynamic Wave',
      subtitle: 'Alternating wave-modulated facet heights with backlit LED seam accents',
    },
    'wood-fusion': {
      name: 'Wood Fusion',
      subtitle: 'Matte black metal shell paired with natural oak faceted wings and warm glow',
    },
    'compact-studio': {
      name: 'Compact Studio',
      subtitle: 'Space-efficient asymmetric origami counter engineered for boutique studios',
    },
    'grand-corporate': {
      name: 'Grand Corporate',
      subtitle: 'Wide monumental lobby counter with elevated riser shelf and brushed gold inlays',
    },
    'retail-vertex': {
      name: 'Retail Vertex',
      subtitle: 'Bold dark graphite retail checkout with high-contrast copper-gold center vertex',
    },
    'cafe-geometry': {
      name: 'Cafe Geometry',
      subtitle: 'Warm espresso-oak top and bronze folded steel service counter with bag ledge',
    },
    'diamond-display': {
      name: 'Diamond Display',
      subtitle: 'Faceted retail showcase with smoked tempered glass top and illuminated vitrine',
    },
    'info-point': {
      name: 'Info Point',
      subtitle: 'Compact high-visibility kiosk counter with dual-tone matte black & gold vertex',
    },
    'executive-blade': {
      name: 'Executive Blade',
      subtitle: 'Architectural open-legroom executive desk on swept folded steel blade supports',
    },
    'industrial-workstation': {
      name: 'Industrial Workstation',
      subtitle: 'Graphite folded steel studio desk with modular diagonal truss legs',
    },
    'cyber-desk': {
      name: 'Cyber Desk',
      subtitle: 'Futuristic matte black workstation with sharp angular legs and cool cyan LED trim',
    },
    'vertex-conference': {
      name: 'Vertex Conference',
      subtitle: 'Monumental 3-meter octagonal conference table over twin faceted steel prisms',
    },
    'prism-coffee': {
      name: 'Prism Coffee',
      subtitle: 'Low sculptural faceted lounge table in brushed metal over recessed plinth',
    },
    'hexa-side-table': {
      name: 'Hexa Side Table',
      subtitle: 'Compact geometric hexagonal top balanced on a chamfered metal pedestal',
    },
    'polygon-dining': {
      name: 'Polygon Dining',
      subtitle: 'Architectural dining table pairing smoked oak slab with split V-trestle steel',
    },
    'sculpt-console': {
      name: 'Sculpt Console',
      subtitle: 'Slim gallery console with marble top over an asymmetric folded metal ribbon',
    },
  },
  facadePatterns: {
    zigzag: 'Zigzag',
    wave: 'Wave',
    modular: 'Modular',
  },
  environmentPanel: {
    studioDefault: 'Studio Default',
    studioDefaultDesc: 'Clean neutral studio backdrop without enclosing walls',
    roomEnvironment: 'Room & Store',
    resetRoom: 'Reset room to preset defaults',
    resetRoomShort: 'Reset',
    enableRoomPrompt: 'Enable 3D Room & Store View',
    roomFitWarningTitle: 'Furniture exceeds room interior dimensions',
    roomFitOverflowDesc:
      'Furniture footprint ({w}×{d}×{h} mm) is larger than current room space.',
    roomFitBoundaryDesc:
      'Furniture overlaps or extends beyond one or more room walls.',
    subPresets: 'Presets',
    subDimensions: 'Dimensions',
    subArchitecture: 'Architecture',
    subStyle: 'Style',
    subSurfaces: 'Surfaces',
    subLighting: 'Lighting',
    subObjects: 'Objects',
    subPlacement: 'Position',
    subCamera: 'Camera',
    searchPlaceholder: 'Search 20 room & store environments...',
    catAll: 'All (20)',
    catResidentialOffice: 'Office & Home',
    catCommercialRetail: 'Retail & Store',
    defaultTag: 'Default',
    objectsUnit: 'props',
    noPresetsFound: 'No matching environments found.',
    roomWidth: 'Room Width',
    roomLength: 'Room Length',
    ceilingHeight: 'Ceiling Height',
    wallThickness: 'Wall Thickness',
    syncFloorToRoom: 'Match Floor to Room Bounds',
    floorWidth: 'Floor Width',
    floorLength: 'Floor Length',
    openWallsTitle: 'Open / Cutaway Walls',
    openWallsHint: 'Toggle walls open for unobstructed interior camera views.',
    wallNames: {
      front: 'Front',
      back: 'Back',
      left: 'Left',
      right: 'Right',
      ceiling: 'Ceiling',
    },
    ceilingStyle: 'Ceiling Architecture',
    ceilingColor: 'Ceiling',
    ceilingAccent: 'Accent',
    ceilingStyles: {
      standard: 'Standard Flat',
      'false-ceiling': 'Cove False Ceiling',
      'exposed-industrial': 'Exposed Industrial',
      'decorative-panels': 'Timber Baffles',
      'recessed-lighting': 'Recessed Downlights',
      'track-lighting': 'Commercial Track',
    },
    openingsTitle: 'Doors, Windows & Glazing',
    openingTypes: {
      window: 'Window',
      door: 'Door',
      'glass-partition': 'Glass Partition',
      'storefront-glass': 'Storefront Glass',
    },
    openingWidth: 'Opening Width',
    openingHeight: 'Opening Height',
    openingOffset: 'Horizontal Offset',
    sillHeight: 'Sill Height',
    removeOpening: 'Remove opening',
    noOpenings: 'No openings added to walls yet.',
    styleNote:
      'Interior style updates walls, flooring, ceiling, and room lighting without changing your furniture.',
    styles: {
      minimalist: 'Minimalist',
      modern: 'Modern',
      luxury: 'Luxury',
      industrial: 'Industrial',
      scandinavian: 'Scandinavian',
      contemporary: 'Contemporary',
      classic: 'Classic',
      corporate: 'Corporate',
      'boutique-retail': 'Boutique / Retail',
    },
    wallFinish: 'Wall Finish & Color',
    wallMaterials: {
      'painted-drywall': 'Painted Drywall',
      'architectural-concrete': 'Concrete',
      'exposed-brick': 'Exposed Brick',
      'decorative-panels': 'Decorative Panels',
      'wood-slats': 'Wood Slats',
      'marble-stone': 'Marble / Stone',
      'textured-wallpaper': 'Wallpaper',
      'glass-partition-wall': 'Glass Wall',
    },
    wallColor: 'Wall',
    accentWallColor: 'Accent Wall',
    accentWallSide: 'Accent Wall Side',
    floorFinish: 'Flooring Finish & Scale',
    floorMaterials: {
      'polished-concrete': 'Polished Concrete',
      'natural-wood': 'Natural Wood',
      'oak-flooring': 'Oak Flooring',
      'marble-floor': 'Marble',
      'ceramic-tiles': 'Ceramic Tiles',
      'porcelain-tiles': 'Porcelain Slabs',
      'woven-carpet': 'Carpet',
      'dark-stone': 'Dark Stone',
    },
    floorColor: 'Floor',
    skirtingColor: 'Baseboard',
    tilePlankScale: 'Tile / Plank Scale',
    floorRoughness: 'Floor Matte / Sheen',
    lightingPresets: {
      'natural-daylight': 'Natural Daylight',
      'warm-interior': 'Warm Interior',
      'neutral-office': 'Neutral Office',
      'cool-commercial': 'Cool Commercial',
      evening: 'Evening Mood',
      mixed: 'Mixed Architectural',
    },
    lightIntensity: 'Overall Intensity',
    colorTemp: 'Color Temperature',
    sunIntensity: 'Directional Sun',
    sunAzimuth: 'Sun Azimuth',
    sunElevation: 'Sun Elevation',
    ambientIllumination: 'Ambient Bounce',
    shadowSoftness: 'Shadow Softness',
    exposure: 'Exposure',
    addInteriorObject: 'Add Interior Object',
    sceneObjectsList: 'Objects in Room',
    hideObject: 'Hide object',
    showObject: 'Show object',
    duplicateObject: 'Duplicate object',
    removeObject: 'Remove object',
    noObjects: 'No interior props in this scene.',
    objectTypes: {
      'office-chair': 'Office Chair',
      sofa: 'Sofa / Lounge',
      'coffee-table': 'Coffee Table',
      shelf: 'Shelving Unit',
      cabinet: 'Credenza / Cabinet',
      'display-stand': 'Display Pedestal',
      'retail-shelving': 'Retail Wall Rack',
      plant: 'Potted Plant',
      'decor-object': 'Sculptural Decor',
      'pendant-light': 'Pendant Light',
      'floor-lamp': 'Floor Lamp',
      'wall-light': 'Wall Sconce',
      rug: 'Area Rug',
      'reception-accessory': 'Desk Terminal',
    },
    posX: 'Position X',
    posZ: 'Position Z',
    rotationY: 'Rotation Y',
    objectScale: 'Scale',
    centerInRoom: 'Center in Room',
    resetPlacement: 'Reset Position',
    showFloorGrid: 'Show Room Floor Grid',
    showRoomGuides: 'Wall Clearance Guides',
    framingModeLabel: 'Camera Framing',
    focusOnFurniture: 'Focus on Furniture',
    showEntireRoom: 'Show Entire Room',
    cameraPresetsLabel: 'Room & Furniture Views',
    camThreeQuarter: '3/4 View',
    camRoomOverview: 'Room',
    presetNames: {
      'modern-executive-office': 'Modern Executive Office',
      'minimalist-office': 'Minimalist Office',
      'luxury-office': 'Luxury Office',
      'creative-studio': 'Creative Studio',
      'home-office': 'Home Office',
      'modern-living-room': 'Modern Living Room',
      'luxury-living-room': 'Luxury Living Room',
      'meeting-room': 'Meeting Room',
      'conference-room': 'Conference Room',
      'corporate-reception-lobby': 'Corporate Reception Lobby',
      'modern-retail-store': 'Modern Retail Store',
      'luxury-boutique': 'Luxury Boutique',
      'electronics-store': 'Electronics Store',
      'shopping-mall-reception': 'Shopping Mall Reception',
      'beauty-salon-reception': 'Beauty Salon Reception',
      'hotel-reception-lobby': 'Hotel Reception Lobby',
      'restaurant-interior': 'Restaurant Interior',
      'modern-cafe': 'Modern Cafe',
      'exhibition-showroom': 'Exhibition & Showroom',
      'commercial-service-counter': 'Commercial Service Counter',
    },
  },
  technicalDrawings: {
    tabs: {
      orthographic: 'Orthographic Views',
      component: 'Component Details',
      exploded: 'Exploded Assembly',
      bom: 'BOM & Schedule',
      documentation: 'Manufacturing Notes & Docs',
    },
    sidebarTabs: {
      sheet: 'Sheet',
      annotations: 'Dims',
      titleBlock: 'Title',
      export: 'PDF',
    },
    controls: {
      settingsBtn: 'Drawing Settings',
      units: 'Drawing Units',
      paperFormat: 'Paper Size & Orientation',
      landscape: 'Landscape',
      portrait: 'Portrait',
      scale: 'Engineering Scale',
      autoScale: 'Auto Fit',
      manualScale: 'Manual 1:N',
      projectionStandard: 'Projection Standard',
      thirdAngle: 'Third-Angle',
      firstAngle: 'First-Angle',
      showDimensions: 'Show Dimension Lines',
      showHiddenLines: 'Show Hidden Edges (Dashed)',
      isometricWireframe: 'Isometric Wireframe Mode',
      verifiedEnvelope: 'Verified Overall Envelope',
      componentsCount: 'modeled components',
    },
    annotations: {
      description:
        'Add manual dimensions or callout notes directly onto Front, Side, or Top orthographic views.',
      targetView: 'Target View',
      views: {
        front: 'Front',
        side: 'Side',
        top: 'Top',
      },
      kind: 'Annotation Type',
      kinds: {
        horizontal: 'Horizontal',
        vertical: 'Vertical',
        aligned: 'Aligned',
        leader: 'Leader Note',
      },
      customLabel: 'Optional Override Label',
      labelPlaceholder: 'Leave blank for auto-measured value...',
      pickPointsBtn: 'Pick 2 Points on Sheet',
      clickFirstPoint: 'Click 1st Point on View...',
      clickSecondPoint: 'Click 2nd Point on View...',
      pickHint: 'Click two points inside the highlighted view.',
      cancel: 'Cancel',
      listTitle: 'Manual Annotations',
      empty: 'No manual annotations added yet.',
      remove: 'Delete annotation',
      autoMeasuredPlaceholder: 'Auto-measured dimension',
      offset: 'Offset',
    },
    titleBlock: {
      company: 'Studio / Company Name',
      product: 'Product Name',
      drawingTitle: 'Drawing Title',
      drawingNumber: 'Drawing Number',
      revision: 'Revision',
      date: 'Issue Date',
      drawnBy: 'Drawn By',
      generalNotes: 'General Sheet Notes',
    },
    export: {
      sectionsTitle: 'Included PDF Pages',
      secMain: 'Main Orthographic & Iso Sheet',
      secComponents: 'Component Detail Sheets',
      secExploded: 'Exploded Assembly & Callouts',
      secBom: 'BOM & Manufacturing Docs',
      vectorNote:
        'Generates a true pure-vector multi-page PDF directly from mathematical projections — never viewport screenshots.',
      resetSettings: 'Reset Drawing Defaults',
      exportPdfBtn: 'Export Vector PDF',
      exportPdfShort: 'PDF',
      exportingBtn: 'Generating PDF...',
    },
    viewer: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fitSheet: 'Fit sheet',
    },
    components: {
      registryTitle: 'Component Registry',
      thickness: 'Plate Thickness',
      unspecified: 'Unspecified',
      material: 'Material',
      finish: 'Finish',
      area: 'Surface Area',
      bendsLabel: 'Bend / Fold Status',
    },
    componentCategories: {
      MAIN_STRUCTURAL_PANEL: 'Structural Backing',
      FRONT_DECORATIVE_PANEL: 'Front Facet Panel',
      SIDE_PANEL: 'Side Wing / Support',
      COUNTERTOP: 'Countertop Slab',
      BASE_PANEL: 'Base Plinth',
      SUPPORT_STRUCTURE: 'Support Structure',
      DRAWER: 'Storage Pedestal',
      SHELF: 'Shelf / Riser',
      DECORATIVE_TRIM: 'Trim / Vitrine',
      LED_CHANNEL: 'LED Channel',
      BRANDING_ELEMENT: 'Branding / Signage',
    },
    exploded: {
      spacingLabel: 'Explode Separation',
      limitationNotice:
        'Exploded distances show procedural assembly offsets. Exact fasteners, welds, and drawer slide hardware are not modeled.',
      hidePart: 'Hide part in exploded view',
      showPart: 'Show part in exploded view',
    },
    bom: {
      title: 'Bill of Materials (BOM) & Schedules',
      subtitle:
        'Derived directly from the parametric 3D furniture geometry and material registry.',
      groupAll: 'All Parts',
      groupCategory: 'By Category',
      groupMaterial: 'By Material',
      colId: 'Part ID',
      colName: 'Part Name',
      colCategory: 'Category',
      colQty: 'Qty',
      colDims: 'W × H × D',
      colThickness: 'Thickness',
      colMaterial: 'Material / Finish',
      colArea: 'Area',
      colNotes: 'Notes',
      materialScheduleTitle: 'Material Schedule Summary',
      thicknessScheduleTitle: 'Thickness Schedule Summary',
      pcs: 'pcs',
    },
    docs: {
      userNotesTitle: 'User-Defined Manufacturing Notes',
      userNotesHint:
        'Add shop-floor instructions, tolerances, or client finish sign-off notes.',
      userNotesPlaceholder:
        'Enter workshop tolerances, edge welding notes, cable entry details, or delivery requirements...',
      verifiedTitle: 'Verified Model Data',
      userDefinedTitle: 'User-Defined Manufacturing Data',
      unavailableTitle: 'Unavailable Manufacturing Data',
      ledTitle: 'LED Channel Specification',
      ledPlacement: 'Placement',
      ledStripWidth: 'Strip Width',
      ledEstLength: 'Est. Linear Run',
      ledElectrical: 'Electrical Specs',
      ledDisabled: 'Integrated LED channel is disabled in this configuration.',
      brandingTitle: 'Branding & Signage Schedule',
      noBranding: 'No custom branding elements configured.',
    },
  },
  publicView: {
    tabs: {
      models: 'Models',
      size: 'Size',
      scene: 'Room',
      light: 'Light',
    },
    modelsTitle: 'Browse Models',
    sizeTitle: 'Resize Counter',
    resetSize: 'Reset size',
    unitLabel: 'Unit',
    personTitle: 'Person Scale',
    showPerson: 'Add person',
    personType: 'Person',
    personMale: 'Male',
    personFemale: 'Female',
    personSeated: 'Seated',
    personPosition: 'Position',
    posLeft: 'Left',
    posFront: 'Front',
    posRight: 'Right',
    posBehind: 'Behind',
    personHeight: 'Height',
    roomTitle: 'Room Preview',
    simpleStudio: 'Plain Studio',
    roomAll: 'All Rooms',
    roomOffice: 'Office',
    roomRetail: 'Retail',
    studioMoodTitle: 'Studio Lighting',
    darkGallery: 'Dark Gallery',
    warmShowroom: 'Warm Showroom',
    roomLightTitle: 'Room Lighting',
    roomBrightness: 'Brightness',
    counterLedTitle: 'Counter Light',
    counterLedToggle: 'Integrated LED',
    ledBrightness: 'LED Brightness',
    orbitHint: 'Drag to rotate · Scroll to zoom',
    resetView: 'Reset View',
    view3D: '3D',
    viewFront: 'Front',
    viewSide: 'Side',
    showRuler: 'Dimensions',
    openControls: 'Customize',
    closeControls: 'Done',
    showingModels: '{shown} models',
    prevModel: 'Previous model',
    nextModel: 'Next model',
    hidePanel: 'Collapse panel',
    showPanel: 'Expand panel',
    proportionGuide: 'Live Proportion',
    atelierTagline: 'Architectural Metalwork',
    tourButton: 'Guide',
    tour: {
      skip: 'Skip',
      prev: 'Back',
      next: 'Next',
      finish: 'Finish',
      steps: [
        {
          title: 'Counter Categories',
          description:
            'Filter the showroom quickly across Reception desks, Retail counters, Executive desks, and Sculptural tables.',
        },
        {
          title: 'Interactive 3D Stage',
          description:
            'Drag to rotate around the counter, scroll or pinch to zoom, and review the live piece title and exact dimensions here.',
        },
        {
          title: 'Browse All 20 Models',
          description:
            'Search and compare every polygonal metal design. Click any card to load it instantly on the 3D stage.',
        },
        {
          title: 'Resize Dimensions',
          description:
            'Adjust Width, Height, and Depth in centimeters, millimeters, or meters with a live isometric proportion preview.',
        },
        {
          title: 'Add Person & Room',
          description:
            'Place a standing or seated person around the counter for real-world scale, or switch into 20 realistic office and retail rooms.',
        },
        {
          title: 'Studio & LED Lighting',
          description:
            'Change between Dark Gallery and Warm Showroom lighting, adjust room brightness, or customize the integrated LED glow.',
        },
        {
          title: 'Camera & Quick Switcher',
          description:
            'Flip through all 20 counters with Previous / Next, jump to Front or Side views, toggle dimension rulers, or reset the angle.',
        },
        {
          title: 'Request a Custom Quote',
          description:
            'When your counter is ready, send us your exact dimensions and selected model for a tailored manufacturing quote.',
        },
      ],
    },
  },
};

const FA: TranslationSchema = {
  brandName: 'METAL SIGN',
  brandSubtitle: 'استودیو مبلمان فلزی چندضلعی سه‌بعدی',
  languageName: 'فارسی',
  dirLabel: 'RTL',
  header: {
    renameProjectHint: 'برای تغییر نام پروژه کلیک کنید',
    undo: 'بازگشت',
    redo: 'تکرار',
    reset: 'بازنشانی',
    resetTitle: 'بازگردانی به تنظیمات پیش‌فرض مدل',
    saved: 'ذخیره‌شده‌ها',
    export: 'خروجی',
    requestQuote: 'درخواست پیش‌فاکتور',
    language: 'زبان',
    theme: 'پوسته ظاهری',
    themeLight: 'روشن',
    themeDark: 'تیره',
    themeSystem: 'سیستم',
    workspaceSwitcherLabel: 'محیط کاری',
    workspace3D: 'استودیو سه‌بعدی',
    workspaceDrawings: 'نقشه‌های فنی و ساخت',
    workspace3DShort: '۳D',
    workspaceDrawingsShort: 'نقشه فنی',
    publicView: 'نمای عمومی',
    adminStudio: 'پنل مدیریت',
  },
  workspace: {
    collapseConfig: 'بستن پنل تنظیمات',
    expandConfig: 'باز کردن پنل تنظیمات',
    collapseProps: 'بستن پنل مشخصات',
    expandProps: 'باز کردن پنل مشخصات',
    configureTab: 'پیکربندی',
    specsTab: 'مشخصات و اجزا',
    configControlsDrawer: 'تنظیمات مدل',
    propsDimsDrawer: 'مشخصات و ابعاد',
    closeDrawer: 'بستن پنجره',
    mobileNav: {
      design: 'طراحی',
      branding: 'لوگو',
      materials: 'متریال',
      lighting: 'نورپردازی',
      scale: 'مقیاس',
      environment: 'محیط',
      more: 'بیشتر',
    },
    mobileDesignTabs: {
      presets: 'مدل‌ها',
      dimensions: 'ابعاد',
      geometry: 'هندسه',
      panels: 'پنل نما',
      sides: 'کنارها',
      countertop: 'رویه',
      finishing: 'پرداخت',
    },
    drawerExpand: 'بزرگ‌نمایی پنل',
    drawerCollapse: 'حالت فشرده پنل',
    moreActions: 'سایر گزینه‌ها',
    projectActions: 'اقدامات پروژه و استودیو',
    specsAndPartTab: 'مشخصات فنی و قطعه انتخاب‌شده',
    lightingAndAccessories: 'نورپردازی و تجهیزات جانبی',
    accessoriesHeading: 'تجهیزات و یراق‌آلات',
    save: 'ذخیره',
  },
  viewport: {
    orbitHint: 'چرخش: کشیدن · بزرگ‌نمایی: اسکرول · انتخاب قطعه: کلیک',
    touchOrbitHint: 'برای چرخش بکشید · با دو انگشت بزرگ‌نمایی کنید',
    dismissHint: 'بستن راهنما',
    edit: 'ویرایش',
    clearSelection: 'لغو انتخاب',
    contextInterrupted: 'ارتباط گرافیکی سه‌بعدی متوقف شد',
    contextSuspended: 'مرورگر به‌طور موقت پردازش WebGL را متوقف کرد.',
    restoreScene: 'بازیابی صحنه سه‌بعدی',
    dimW: 'عرض',
    dimH: 'ارتفاع',
    dimD: 'عمق',
  },
  toolbar: {
    perspective3D: 'سه‌بعدی',
    front: 'نما',
    side: 'کنار',
    top: 'بالا',
    resetCamera: 'بازنشانی دوربین',
    persp: 'پرسپکتیو',
    ortho: 'ارتوگرافیک',
    toggleProjection: 'تغییر حالت پرسپکتیو / ارتوگرافیک',
    grid: 'شبکه',
    toggleGrid: 'نمایش یا مخفی‌کردن شبکه کف استودیو',
    dims: 'ابعاد',
    toggleDims: 'نمایش یا مخفی‌کردن خطوط اندازه سه‌بعدی',
    gallery: 'گالری',
    showroom: 'شوروم',
    toggleTheme: 'تغییر نورپردازی استودیو',
    explode: 'انفجاری',
    toggleExplode: 'نمایش نمای انفجاری قطعات',
    fitScene: 'کادر کل صحنه',
    furnitureView: 'نمای مبلمان',
    toggleFraming: 'تغییر کادربندی بین کل صحنه و فقط مبلمان',
  },
  sidebar: {
    configuration: 'پیکربندی مهندسی',
    facetsUnit: 'وجه',
    panelsUnit: 'پنل',
    gapUnit: 'درز',
    asymShort: 'عدم‌تقارن',
    on: 'روشن',
    off: 'خاموش',
    secPresets: '۱. مدل‌های آماده',
    secEnvironment: 'محیط و فضا',
    secBranding: 'لوگو و برندینگ',
    secScaleEnvironment: 'مقیاس و محیط صحنه',
    secDimensions: '۲. ابعاد کلی',
    secGeometry: '۳. هندسه اصلی',
    secFrontPanels: '۴. پنل‌های نما',
    secSidePanels: '۵. پنل‌های کناری',
    secCountertop: '۶. صفحه رویه',
    secMaterials: '۷. متریال و رنگ',
    secLighting: '۸. نورپردازی LED',
    secAccessories: '۹. تجهیزات جانبی',
    secFinishing: '۱۰. جزئیات پرداخت',
  },
  brandingPanel: {
    addTextLogo: 'افزودن متن لوگو',
    uploadLogoImage: 'آپلود تصویر لوگو',
    dragIn3D: 'ویرایش / کشیدن در سه‌بعدی',
    pickSurfaceOnModel: 'انتخاب سطح روی مدل',
    dragModeHint: 'لوگو را مستقیماً روی سطح میز بکشید',
    pickSurfaceHint: 'روی یکی از سطوح مشخص‌شده کلیک کنید',
    done: 'اتمام',
    missingSurfaceWarning:
      'یک یا چند لوگو به سطحی متصل هستند که با تغییر ابعاد یا هندسه حذف شده است.',
    reattachAll: 'اتصال به سطح فعال',
    emptyTitle: 'هنوز لوگویی اضافه نشده است',
    emptySubtitle:
      'متن برجسته فلزی یا نوراندریک اضافه کنید یا فایل PNG/SVG لوگو را آپلود کنید.',
    elementsList: 'لیست لوگوها و متون',
    hideElement: 'مخفی کردن لوگو',
    showElement: 'نمایش لوگو',
    duplicate: 'کپی لوگو',
    delete: 'حذف لوگو',
    elementName: 'عنوان المان',
    textContentGroup: 'متن برند',
    textPlaceholder: 'نام برند یا متن تابلو را وارد کنید...',
    textAlignment: 'چیدمان متن',
    fontSize: 'اندازه حروف',
    letterSpacing: 'فاصله حروف',
    lineSpacing: 'فاصله خطوط',
    imageContentGroup: 'فایل تصویر لوگو',
    replaceImage: 'جایگزینی فایل',
    baseSize: 'عرض لوگو',
    imageOpacity: 'شفافیت',
    imageRenderMode: 'نحوه اعمال تصویر',
    flatTexture: 'چاپ تخت',
    decalProjection: 'برچسب تطبیقی',
    typographyGroup: 'تایپوگرافی و فونت',
    uploadFont: 'آپلود فونت',
    fontCategories: {
      all: 'همه',
      'geometric-sans': 'هندسی',
      'modern-sans': 'مدرن',
      'elegant-serif': 'سریف لوکس',
      industrial: 'صنعتی',
      minimal: 'مینیمال',
      display: 'نمایشی',
      custom: 'سفارشی',
    },
    executionStyleGroup: 'سبک ساخت لوگو',
    fabricationReadyBadge: 'آماده ساخت',
    visualPreviewBadge: 'پیش‌نمایش بصری',
    styles: {
      'flat-vinyl': 'چاپ / وینیل تخت',
      engraved: 'حکاکی لیزری',
      'raised-3d': 'حروف برجسته سه‌بعدی',
      'metallic-3d': 'حروف فلزی برجسته',
      backlit: 'لوگو نوراندریک (Backlit)',
      stencil: 'برش استنسیل / خالی',
    },
    extrusionDepth: 'عمق برجستگی',
    edgeBevel: 'پخ لبه حروف',
    darkerEtch: 'حکاکی تیره',
    lighterEtch: 'حکاکی روشن',
    ledColor: 'رنگ نور پس‌زمینه',
    ledIntensity: 'شدت نور LED',
    haloSpread: 'پخش هاله نور',
    finishMaterial: 'جنس و رنگ لوگو',
    customColor: 'رنگ سفارشی',
    finishes: {
      'champagne-gold': 'طلایی',
      'brushed-silver': 'استیل خش‌دار',
      'polished-silver': 'استیل آینه‌ای',
      bronze: 'برنز',
      copper: 'مس',
      gunmetal: 'گان‌متال',
      'matte-black': 'مشکی مات',
      'matte-white': 'سفید مات',
    },
    placementGroup: 'سطح نصب و جایگاه',
    targetSurface: 'سطح متصل‌شده',
    quickAlign: 'تراز سریع',
    aligns: {
      center: 'وسط',
      'top-center': 'بالا',
      'bottom-center': 'پایین',
      left: 'چپ',
      right: 'راست',
    },
    posX: 'موقعیت X',
    posY: 'موقعیت Y',
    surfaceOffset: 'فاصله از سطح',
    rotation: 'چرخش',
    scaleGroup: 'مقیاس و تناسب',
    lockAspect: 'قفل تناسب',
    uniformScale: 'مقیاس یکنواخت',
    widthScale: 'مقیاس عرض',
    heightScale: 'مقیاس ارتفاع',
    surfaceFrontPanel: 'پنل نما',
    surfaceSideLeft: 'پنل کناری چپ',
    surfaceSideRight: 'پنل کناری راست',
    surfaceCountertop: 'صفحه رویه',
    surfaceCore: 'بدنه پیشانی',
    surfaceMissingTag: 'بدون سطح',
    defaultTextName: 'لوگو متنی',
    defaultImageName: 'لوگو تصویری',
    uploadFailed: 'بارگذاری فایل تصویر ناموفق بود.',
    fontUploadFailed: 'بارگذاری فونت سفارشی ناموفق بود.',
  },
  scalePanel: {
    summaryOff: 'خاموش',
    summaryHumanOnly: 'مدل انسانی',
    summaryChairsOnly: '{count} صندلی',
    summaryBoth: 'انسان + {count} صندلی',
    groupHuman: 'مقیاس انسانی',
    showHuman: 'نمایش مدل انسانی',
    humanModel: 'مدل مرجع',
    humanModels: {
      'standing-male': 'مرد بزرگسال ایستاده',
      'standing-female': 'زن بزرگسال ایستاده',
      'seated-adult': 'فرد بزرگسال نشسته',
      'standing-silhouette': 'سیلوئت خنثی ایستاده',
      'seated-silhouette': 'سیلوئت خنثی نشسته',
    },
    pose: 'وضعیت بدن',
    poses: {
      standing: 'ایستاده',
      seated: 'نشسته',
    },
    position: 'جهت قرارگیری',
    positions: {
      'front-left': 'جلو چپ',
      'front-center': 'جلو وسط',
      'front-right': 'جلو راست',
      'left-side': 'سمت چپ',
      'right-side': 'سمت راست',
      behind: 'پشت',
    },
    height: 'قد مرجع',
    seatedApproxNote: 'قد تقریبی در حالت نشسته (~۹۰ سانتی‌متر از سطح نشیمن)',
    offsetX: 'جابه‌جایی چپ / راست',
    offsetZ: 'جابه‌جایی جلو / عقب',
    rotation: 'چرخش مدل انسانی',
    resetHuman: 'بازنشانی موقعیت',
    groupChairs: 'صندلی‌ها',
    showChairs: 'نمایش صندلی‌های مقیاس',
    chairType: 'نوع صندلی',
    chairTypes: {
      'modern-office-chair': 'صندلی اداری مدرن',
      'minimalist-visitor-chair': 'صندلی انتظار مینیمال',
      'executive-office-chair': 'صندلی مدیریتی چرمی',
      'bar-stool': 'صندلی بار بلند',
      'dining-chair': 'صندلی ناهارخوری',
      'modern-counter-stool': 'چهارپایه کانتر مدرن',
    },
    chairCount: 'تعداد صندلی',
    chairOffsetX: 'جابه‌جایی افقی X',
    chairOffsetZ: 'جابه‌جایی عمقی Z',
    chairRotation: 'چرخش صندلی‌ها',
    resetChairs: 'بازنشانی چیدمان صندلی',
    groupDimensions: 'اندازه‌گذاری و ارگونومی',
    showGuides: 'نمایش خطوط اندازه',
    showHumanHeight: 'نمایش قد انسان',
    showFurnitureDims: 'نمایش ابعاد مبلمان',
    showErgoGuides: 'خطوط راهنمای ارگونومی',
    ergoDisclaimer: 'فقط برای مرجع بصری — ابعاد محصول را تغییر نمی‌دهد.',
    measurementUnit: 'واحد اندازه‌گیری',
    ergoStandingCounter: 'مرجع کانتر ایستاده',
    ergoDeskTable: 'مرجع میز کار / ناهارخوری',
    ergoCoffeeTable: 'مرجع میز جلو مبلی',
    ergoChairSeat: 'مرجع ارتفاع نشیمن',
    humanBadge: 'قد فرد',
    seatedBadge: 'نشسته',
    seatLabel: 'نشیمن',
    countertopLabel: 'رویه',
    groupScene: 'صحنه و کادربندی',
    showGrid: 'نمایش شبکه کف',
    showFloor: 'نمایش کف استودیو',
    showShadows: 'نمایش سایه‌ها',
    fitEntireScene: 'نمای کل صحنه',
    furnitureOnlyView: 'نمای فقط مبلمان',
  },
  presetsPanel: {
    searchPlaceholder: 'جستجو در ۲۰ مدل آماده مبلمان...',
    clearSearch: 'پاک کردن جستجو',
    all: 'همه',
    reception: 'پذیرش',
    retail: 'فروشگاهی',
    desk: 'میز کار',
    table: 'میزها',
    showingCount: 'نمایش {shown} از {total} طرح',
    clickToLoad: 'برای بارگذاری در سه‌بعدی کلیک کنید',
    noMatches: 'هیچ مدلی با «{query}» مطابقت ندارد.',
    active: 'فعال',
    select: 'انتخاب',
  },
  dimensionsPanel: {
    width: 'عرض کلی',
    height: 'ارتفاع کلی',
    depth: 'عمق کلی',
    baseHeight: 'ارتفاع پایه (پاخور)',
  },
  geometryPanel: {
    foldTessellation: 'شبکه‌بندی شکست‌ها',
    origamiPlanes: 'سطوح اوریگامی',
    crystallineFacets: 'وجوه کریستالی',
    facadePattern: 'الگوی نمای چندضلعی',
    zigzag: 'زیگزاگ',
    wave: 'موج‌دار',
    modular: 'ماژولار',
    asymmetry: 'عدم‌تقارن معماری',
    frontRake: 'زاویه شیب نما',
    cornerBevel: 'شدت پخ لبه‌ها',
  },
  frontPanelsPanel: {
    facetCount: 'تعداد وجوه نما',
    foldAngle: 'زاویه شکست وجوه',
    reliefDepth: 'عمق برجستگی پنل',
    selectIndividual: 'انتخاب پنل منفرد',
    clearCustom: 'حذف {count} تنظیم دستی',
  },
  sidePanelsPanel: {
    wingProfile: 'فرم بال کناری',
    wingAngle: 'زاویه بال کناری',
    shapes: {
      faceted: 'چندوجهی',
      angular: 'زاویه‌دار',
      tapered: 'مخروطی',
      vertical: 'عمودی',
      open: 'باز',
    },
  },
  countertopPanel: {
    topProfile: 'پروفیل صفحه رویه',
    slabThickness: 'ضخامت صفحه',
    frontOverhang: 'پیش‌آمدگی جلو',
    profiles: {
      chamfered: 'پخ‌دار',
      straight: 'ساده',
      polygonal: 'چندضلعی',
      hexagonal: 'شش‌ضلعی',
      octagonal: 'هشت‌ضلعی',
    },
  },
  materialsPanel: {
    targetComponent: 'بخش هدف',
    targets: {
      primaryFacade: 'نمای اصلی',
      accentFacade: 'وجوه تاکیدی',
      countertop: 'صفحه رویه',
      sidePanels: 'بال‌های کناری',
      base: 'پایه و پاخور',
      core: 'بدنه داخلی',
    },
    accentDistribution: 'توزیع رنگ تاکیدی',
    accentNone: 'بدون تاکید',
    accentHero: 'تک‌شاخص',
    accentAlt: 'یکی‌درمیان',
    accentCluster: 'خوشه‌ای',
    anchorPanel: 'شماره پنل شاخص',
    materialLibrary: 'کتابخانه متریال',
    categories: {
      all: 'همه',
      metal: 'فلزات',
      'painted-metal': 'رنگ پودری',
      wood: 'چوب',
      stone: 'سنگ',
      custom: 'سفارشی',
    },
    advancedControls: 'تنظیمات پیشرفته متریال',
    surfaceColor: 'رنگ پایه',
    metallic: 'فلزی بودن',
    roughness: 'زبری سطح',
    reflectivity: 'بازتاب نور',
    clearcoat: 'پوشش براق',
    textureScale: 'مقیاس بافت',
    textureIntensity: 'شدت بافت',
    surfaceTexture: 'بافت سطح',
    textures: {
      none: 'صاف',
      'brushed-metal': 'فلز خش‌دار',
      'powder-coat': 'پودری مات',
      'wood-grain': 'رگه چوب',
      'marble-vein': 'رگه مرمر',
      'granite-speckle': 'دانه گرانیت',
      'travertine-pores': 'تخلخل تراورتن',
      'concrete-mineral': 'بافت بتن',
    },
  },
  lightingPanel: {
    integratedLed: 'نوار نور مخفی LED',
    ledPlacement: 'محل نصب LED',
    positions: {
      'under-base': 'زیر پایه',
      'under-counter': 'زیر صفحه',
      'base-and-counter': 'پایه و صفحه',
      'panel-seams': 'شیار پنل‌ها',
    },
    colorTemp: 'دمای رنگ نور',
    warmWhite: 'آفتابی ۳۰۰۰K',
    neutralWhite: 'نچرال ۴۰۰۰K',
    coolWhite: 'مهتابی ۶۰۰۰K',
    rgbColor: 'رنگ دلخواه نور RGB',
    intensity: 'شدت نور LED',
    stripWidth: 'عرض نوار نور',
  },
  accessoriesPanel: {
    transactionRiser: 'پیشخوان بالایی مراجعه‌کننده',
    transactionRiserHint: 'صفحه مرتفع برای تحویل و امضا',
    riserElevation: 'ارتفاع پیشخوان بالایی',
    bagShelf: 'طاقچه کیف مراجعه‌کننده',
    bagShelfHint: 'رف فلزی تاشو در جلوی کانتر',
    displayVitrine: 'محفظه ویترین نمایش',
    displayVitrineHint: 'سینی نمایش زیر صفحه شیشه‌ای',
    storagePedestal: 'فایل کشودار پرسنل',
    storagePedestalHint: 'ماژول کمد فلزی ۳ کشو',
    cableGrommet: 'درپوش عبور کابل آنودایز',
    cableGrommetHint: 'خروجی هم‌سطح برق و شبکه',
  },
  finishingPanel: {
    seamGap: 'فاصله درز بین پنل‌ها',
    shadowTrim: 'نوار سایه‌خط پشت درزها',
    levelingFeet: 'پایه رگلاژ ماشین‌کاری‌شده',
    chamferPolish: 'پوشش براق لبه‌های پخ‌خورده',
  },
  propertiesSidebar: {
    title: 'مشخصات و ابعاد',
    selectedComponent: 'قطعه انتخاب‌شده',
    clearSelection: 'لغو انتخاب',
    panelZOffset: 'جابجایی عمق پنل',
    panelPitchTilt: 'شیب عمودی پنل',
    resetPanelOverride: 'بازنشانی تنظیم پنل',
    assignSurfaceMaterial: 'انتخاب متریال سطح',
    customTint: 'رنگ سفارشی',
    customFinish: 'پرداخت سفارشی',
    emptySelectionHint:
      'روی هر پنل چندضلعی، صفحه رویه، بال کناری یا پایه در نمای سه‌بعدی کلیک کنید تا به‌صورت جداگانه ویرایش شود.',
    overallEnvelope: 'ابعاد کلی سازه',
    width: 'عرض',
    height: 'ارتفاع',
    depth: 'عمق',
    facadeClearHeight: 'ارتفاع مفید نما',
    estWeight: 'وزن تقریبی',
    countertopAndBase: 'صفحه رویه و پایه',
    countertopSpan: 'ابعاد صفحه رویه',
    slabThickness: 'ضخامت رویه',
    basePlinth: 'ابعاد پایه',
    plinthHeight: 'ارتفاع پاخور',
    totalFacetArea: 'مساحت کل وجوه',
    materialSchedule: 'جدول متریال‌ها',
    primary: 'متریال اصلی',
    accent: 'متریال تاکیدی',
    countertop: 'صفحه رویه',
    ledStrip: 'نوار LED',
    disabled: 'غیرفعال',
    panelSchedule: 'لیست پنل‌های چندضلعی',
    pcs: 'عدد',
    accentBadge: 'تاکیدی',
  },
  parts: {
    frontFacetPrefix: 'وجه نما F-',
    countertopSlab: 'صفحه رویه',
    leftWing: 'بال کناری چپ',
    rightWing: 'بال کناری راست',
    basePlinth: 'پایه سازه‌ای',
    innerCarcass: 'اسکلت و بدنه داخلی',
  },
  categories: {
    'reception-desk': 'کانتر پذیرش',
    'office-counter': 'پیشخوان اداری',
    'retail-counter': 'کانتر فروشگاهی',
    'office-desk': 'میز کار اداری',
    'polygonal-table': 'میز چندضلعی',
    custom: 'طراحی سفارشی',
  },
  units: {
    cm: 'سانتی‌متر',
    mm: 'میلی‌متر',
    m: 'متر',
    kg: 'کیلوگرم',
    m2: 'مترمربع',
    deg: '°',
  },
  savedModal: {
    title: 'طرح‌های ذخیره‌شده و فایل‌های پروژه',
    subtitle: 'ذخیره در حافظه مرورگر، تکثیر نسخه‌ها یا ورود فایل JSON.',
    close: 'بستن پنجره ذخیره‌شده‌ها',
    saveAs: 'ذخیره طرح فعلی با نام',
    projectNamePlaceholder: 'نام پروژه...',
    saveBtn: 'ذخیره طرح',
    savedToast: 'طرح «{name}» به‌صورت محلی ذخیره شد.',
    emptyState:
      'هنوز طرحی ذخیره نشده است. برای ساخت آرشیو، پیکربندی فعلی را در بالا ذخیره کنید.',
    facetsLabel: 'وجه',
    load: 'بارگذاری',
    duplicate: 'تکثیر طرح',
    delete: 'حذف طرح',
    importJson: 'ورود JSON',
    invalidJson: 'فایل پیکربندی JSON نامعتبر است.',
  },
  exportModal: {
    title: 'خروجی طراحی و برگه مشخصات فنی',
    subtitle: 'دانلود تصویر رندر PNG، نقشه JSON یا چاپ برگه مشخصات فنی.',
    close: 'بستن پنجره خروجی',
    previewUnavailable: 'پیش‌نمایش سه‌بعدی در دسترس نیست',
    specSubtitle: 'مشخصات فنی و معماری',
    frontFacets: 'وجوه نما',
    panelsWord: 'پنل',
    primaryFinish: 'پوشش اصلی',
    accentFinish: 'پوشش تاکیدی',
    countertop: 'صفحه رویه',
    ledIllumination: 'نورپردازی LED',
    none: 'ندارد',
    estWeight: 'وزن تقریبی ساخت',
    printSpec: 'چاپ برگه مشخصات',
    exportJson: 'خروجی JSON',
    downloadPng: 'دانلود تصویر PNG',
    brandingSchedule: 'جدول مشخصات لوگو و برندینگ',
    brandingSurface: 'سطح نصب',
    brandingStyle: 'سبک اجرا',
    brandingSize: 'اندازه / عمق',
    openTechDrawings: 'نقشه‌های فنی / PDF برداری',
  },
  quoteModal: {
    title: 'درخواست پیش‌فاکتور ساخت',
    subtitle: 'مشخصات مدل چندضلعی خود را بررسی کرده و برای برآورد قیمت مهندسی ارسال کنید.',
    close: 'بستن پنجره پیش‌فاکتور',
    preparedTitle: 'درخواست پیش‌فاکتور ثبت شد',
    preparedTextA: 'پیکربندی شما برای پروژه',
    preparedTextB: 'با کد پیگیری زیر ثبت گردید:',
    preparedTextC:
      'تیم فنی متال ساین پس از بررسی جزئیات ساخت، پیش‌فاکتور اختصاصی را برای شما ارسال خواهد کرد.',
    returnBtn: 'بازگشت به استودیو طراحی',
    previewCaptured: 'تصویر سه‌بعدی ثبت شد',
    dimensionsLabel: 'ابعاد کلی (عرض×ارتفاع×عمق)',
    panelConfigLabel: 'پیکربندی پنل‌ها',
    foldWord: 'شکست',
    sidesWord: 'کنار',
    primaryMaterial: 'متریال اصلی',
    accentMaterial: 'متریال تاکیدی',
    countertop: 'صفحه رویه',
    ledLighting: 'نورپردازی LED',
    disabled: 'غیرفعال',
    accessoriesTrim: 'تجهیزات و یراق‌آلات',
    standardShell: 'بدنه استاندارد',
    brandingSummary: 'لوگو و برندینگ اختصاصی',
    noBranding: 'بدون لوگوی سفارشی',
    customerName: 'نام و نام خانوادگی *',
    customerPlaceholder: 'آرش محمدی',
    company: 'استودیو / شرکت (اختیاری)',
    companyPlaceholder: 'گروه معماری پارس',
    phone: 'شماره تماس *',
    phonePlaceholder: '+98 912 000 0000',
    email: 'ایمیل *',
    emailPlaceholder: 'info@studio.com',
    notes: 'توضیحات تکمیلی و شرایط نصب',
    notesPlaceholder: 'دسترسی حمل‌ونقل، محل عبور کابل‌ها، زمان‌بندی تحویل یا نمونه متریال...',
    validationError: 'لطفاً نام، آدرس ایمیل و شماره تماس خود را وارد کنید.',
    cancel: 'انصراف',
    submit: 'ارسال درخواست پیش‌فاکتور',
    submitting: 'در حال ارسال...',
    riserItem: 'پیشخوان بالایی (+{h} سانتی‌متر)',
    grommetItem: 'درپوش عبور کابل آنودایز',
    bagShelfItem: 'طاقچه کیف مراجعه‌کننده',
    pedestalItem: 'فایل کشودار ۳ طبقه',
  },
  materials: {
    'matte-black-metal': 'پودری مشکی مات',
    'satin-black': 'مشکی ساتن',
    'graphite-metal': 'گرافیت بافت‌دار',
    'brushed-stainless': 'استیل خش‌دار',
    'polished-stainless': 'استیل آینه‌ای براق',
    'brushed-gold': 'طلایی شامپاینی',
    'bronze-metal': 'برنز خش‌دار',
    'copper-metal': 'مس معماری',
    'anodized-aluminum': 'آلومینیوم آنودایز',
    gunmetal: 'گان‌متال دودی',
    'matte-white-metal': 'پودری سفید مات',
    'warm-ivory': 'عاجی گرم',
    'architectural-beige': 'بژ معماری',
    'deep-forest-green': 'سبز جنگلی عمیق',
    'deep-navy': 'سرمه‌ای عمیق',
    terracotta: 'تراکوتا آجری',
    'natural-wood': 'بلوط طبیعی',
    'dark-wood': 'گردو تیره',
    'smoked-oak': 'بلوط دودی',
    'american-walnut': 'گردو آمریکایی',
    'natural-ash': 'ون طبیعی',
    'dark-wenge': 'ونگه تیره',
    'carrara-marble': 'مرمر سفید کارارا',
    marble: 'مرمر مشکی نرو مارکینا',
    'black-granite': 'گرانیت مشکی',
    travertine: 'سنگ تراورتن',
    concrete: 'بتن اکسپوز معماری',
    'dark-engineered-stone': 'سنگ مهندسی تیره',
    'tempered-glass': 'شیشه سکوریت دودی',
  },
  presets: {
    'obsidian-reception': {
      name: 'پذیرش آبسیدین',
      subtitle: 'فولاد مشکی مات با وجوه مثلثی نامتقارن عمیق و نور مخفی آفتابی کف',
    },
    'arctic-reception': {
      name: 'پذیرش آرکتیک',
      subtitle: 'بدنه سفید مات مینیمال با پخ‌های ظریف و نورپردازی سفید خنثی',
    },
    'royal-facet': {
      name: 'رویال فست',
      subtitle: 'ترکیب مشکی مات و برنز خش‌دار با ساختار کریستالی چندلایه و نور تاج',
    },
    'titanium-edge': {
      name: 'تیتانیوم اج',
      subtitle: 'صفحات فلزی برس‌خورده با خطوط تیز پخ‌دار و نور مخفی سرد',
    },
    'dynamic-wave': {
      name: 'موج پویا',
      subtitle: 'وجوه موج‌دار متناوب با نورپردازی خطی در شیار بین پنل‌ها',
    },
    'wood-fusion': {
      name: 'تلفیق چوب و فلز',
      subtitle: 'بدنه فلزی مشکی مات در کنار بال‌های چوب بلوط طبیعی و نور گرم',
    },
    'compact-studio': {
      name: 'استودیو کامپکت',
      subtitle: 'کانتر اوریگامی جمع‌وجور و نامتقارن ویژه فضاهای بوتیک و مدرن',
    },
    'grand-corporate': {
      name: 'لابی سازمانی بزرگ',
      subtitle: 'پیشخوان عریض لابی با پیشخوان بالایی و وجوه طلایی برس‌خورده',
    },
    'retail-vertex': {
      name: 'رتیل ورتکس',
      subtitle: 'صندوق فروشگاهی گرافیتی تیره با وجه مرکزی مسی-طلایی برجسته',
    },
    'cafe-geometry': {
      name: 'کافه هندسی',
      subtitle: 'صفحه چوب تیره اسپرسو و بدنه برنزی تاشو همراه با طاقچه کیف',
    },
    'diamond-display': {
      name: 'ویترین الماس',
      subtitle: 'کانتر نمایش فروشگاهی با رویه شیشه دودی سکوریت و محفظه ویترین نورانی',
    },
    'info-point': {
      name: 'کیوسک اطلاعات',
      subtitle: 'کانتر اطلاع‌رسانی فشرده با طراحی دورنگ مشکی مات و وجه طلایی',
    },
    'executive-blade': {
      name: 'میز مدیریت بلید',
      subtitle: 'میز مدیریتی با فضای باز زیر پا بر روی پایه‌های تیغه‌ای فلز تاشو',
    },
    'industrial-workstation': {
      name: 'ایستگاه کاری صنعتی',
      subtitle: 'میز استودیویی فولاد گرافیتی با پایه‌های خرپایی ضربدری ماژولار',
    },
    'cyber-desk': {
      name: 'سایبر دسک',
      subtitle: 'میز مدرن مشکی مات با پایه‌های زاویه‌دار تیز و نور مخفی فیروزه‌ای',
    },
    'vertex-conference': {
      name: 'کنفرانس ورتکس',
      subtitle: 'میز کنفرانس ۳ متری هشت‌ضلعی بر روی دو پایه منشوری چندوجهی',
    },
    'prism-coffee': {
      name: 'جلومبلی منشوری',
      subtitle: 'میز پذیرایی کم‌ارتفاع چندوجهی از فلز برس‌خورده بر روی پایه فرورفته',
    },
    'hexa-side-table': {
      name: 'میز عسلی شش‌ضلعی',
      subtitle: 'صفحه شش‌ضلعی هندسی متوازن بر روی ستون مرکزی پخ‌خورده',
    },
    'polygon-dining': {
      name: 'ناهارخوری پلیگون',
      subtitle: 'میز ناهارخوری معماری با صفحه گردو دودی و پایه فولادی Vشکل دوتکه',
    },
    'sculpt-console': {
      name: 'کنسول مجسمه‌ای',
      subtitle: 'کنسول باریک گالری با صفحه مرمر بر روی نوار فلزی نامتقارن تاشو',
    },
  },
  facadePatterns: {
    zigzag: 'زیگزاگ',
    wave: 'موج‌دار',
    modular: 'ماژولار',
  },
  environmentPanel: {
    studioDefault: 'استودیو پیش‌فرض',
    studioDefaultDesc: 'پس‌زمینه خنثی استودیو بدون دیوارهای محصور',
    roomEnvironment: 'اتاق و فروشگاه',
    resetRoom: 'بازگردانی اتاق به حالت پیش‌فرض',
    resetRoomShort: 'بازنشانی',
    enableRoomPrompt: 'فعال‌سازی محیط سه‌بعدی اتاق و فروشگاه',
    roomFitWarningTitle: 'ابعاد مبلمان از فضای داخلی اتاق بزرگ‌تر است',
    roomFitOverflowDesc:
      'اشغال فضای مبلمان ({w}×{d}×{h} میلی‌متر) بزرگ‌تر از ابعاد فعلی اتاق است.',
    roomFitBoundaryDesc:
      'مبلمان با یک یا چند دیوار اتاق تداخل دارد یا از مرز آن عبور کرده است.',
    subPresets: 'فضاها',
    subDimensions: 'ابعاد',
    subArchitecture: 'معماری',
    subStyle: 'سبک',
    subSurfaces: 'سطوح',
    subLighting: 'نورپردازی',
    subObjects: 'اشیاء',
    subPlacement: 'چیدمان',
    subCamera: 'دوربین',
    searchPlaceholder: 'جستجو بین ۲۰ محیط اداری و فروشگاهی...',
    catAll: 'همه (۲۰)',
    catResidentialOffice: 'اداری و مسکونی',
    catCommercialRetail: 'تجاری و فروشگاهی',
    defaultTag: 'پیش‌فرض',
    objectsUnit: 'آیتم',
    noPresetsFound: 'محیطی با این جستجو یافت نشد.',
    roomWidth: 'عرض اتاق',
    roomLength: 'طول اتاق',
    ceilingHeight: 'ارتفاع سقف',
    wallThickness: 'ضخامت دیوار',
    syncFloorToRoom: 'هماهنگی کف با ابعاد اتاق',
    floorWidth: 'عرض کف',
    floorLength: 'طول کف',
    openWallsTitle: 'دیوارهای باز / برش‌خورده',
    openWallsHint: 'برای دید بدون مانع دوربین، دیوارها را باز بگذارید.',
    wallNames: {
      front: 'جلو',
      back: 'پشت',
      left: 'چپ',
      right: 'راست',
      ceiling: 'سقف',
    },
    ceilingStyle: 'ساختار سقف',
    ceilingColor: 'سقف',
    ceilingAccent: 'جزئیات',
    ceilingStyles: {
      standard: 'سقف ساده',
      'false-ceiling': 'سقف کاذب نورمخفی',
      'exposed-industrial': 'سقف صنعتی اکسپوز',
      'decorative-panels': 'لوور چوبی سقفی',
      'recessed-lighting': 'هالوژن توکار',
      'track-lighting': 'ریل نورپردازی فروشگاهی',
    },
    openingsTitle: 'درب‌ها، پنجره‌ها و پارتیشن',
    openingTypes: {
      window: 'پنجره',
      door: 'درب',
      'glass-partition': 'پارتیشن شیشه‌ای',
      'storefront-glass': 'ویترین شیشه‌ای',
    },
    openingWidth: 'عرض بازشو',
    openingHeight: 'ارتفاع بازشو',
    openingOffset: 'جابجایی افقی',
    sillHeight: 'ارتفاع از کف',
    removeOpening: 'حذف بازشو',
    noOpenings: 'هنوز درب یا پنجره‌ای اضافه نشده است.',
    styleNote:
      'سبک طراحی داخلی، دیوار، کف، سقف و نور محیط را بدون تغییر در مبلمان تنظیم می‌کند.',
    styles: {
      minimalist: 'مینیمال',
      modern: 'مدرن',
      luxury: 'لوکس',
      industrial: 'صنعتی',
      scandinavian: 'اسکاندیناوی',
      contemporary: 'معاصر',
      classic: 'کلاسیک',
      corporate: 'سازمانی',
      'boutique-retail': 'بوتیک و لوکس تجاری',
    },
    wallFinish: 'متریال و رنگ دیوار',
    wallMaterials: {
      'painted-drywall': 'رنگ مات معماری',
      'architectural-concrete': 'بتن اکسپوز',
      'exposed-brick': 'آجر نما',
      'decorative-panels': 'پنل دکوراتیو',
      'wood-slats': 'ترمووال چوبی',
      'marble-stone': 'سنگ و مرمر',
      'textured-wallpaper': 'کاغذ دیواری بافت‌دار',
      'glass-partition-wall': 'دیوار شیشه‌ای',
    },
    wallColor: 'دیوار',
    accentWallColor: 'دیوار شاخص',
    accentWallSide: 'سمت دیوار شاخص',
    floorFinish: 'متریال و مقیاس کف',
    floorMaterials: {
      'polished-concrete': 'بتن صیقلی',
      'natural-wood': 'چوب طبیعی',
      'oak-flooring': 'پارکت بلوط',
      'marble-floor': 'سنگ مرمر',
      'ceramic-tiles': 'سرامیک',
      'porcelain-tiles': 'اسلب پرسلان',
      'woven-carpet': 'موکت اداری',
      'dark-stone': 'سنگ تیره',
    },
    floorColor: 'کف',
    skirtingColor: 'قرنیز',
    tilePlankScale: 'مقیاس تایل / الوار',
    floorRoughness: 'مات / براق بودن کف',
    lightingPresets: {
      'natural-daylight': 'نور طبیعی روز',
      'warm-interior': 'نور گرم داخلی',
      'neutral-office': 'نور اداری خنثی',
      'cool-commercial': 'نور تجاری سرد',
      evening: 'فضای عصر و شب',
      mixed: 'نور ترکیبی معماری',
    },
    lightIntensity: 'شدت نور کلی',
    colorTemp: 'دمای رنگ',
    sunIntensity: 'شدت نور خورشید',
    sunAzimuth: 'زاویه افقی خورشید',
    sunElevation: 'ارتفاع خورشید',
    ambientIllumination: 'نور محیطی',
    shadowSoftness: 'نرمی سایه‌ها',
    exposure: 'نوردهی دوربین',
    addInteriorObject: 'افزودن شیء داخلی',
    sceneObjectsList: 'اشیاء موجود در فضا',
    hideObject: 'مخفی کردن',
    showObject: 'نمایش',
    duplicateObject: 'تکثیر',
    removeObject: 'حذف',
    noObjects: 'شیئی در فضا وجود ندارد.',
    objectTypes: {
      'office-chair': 'صندلی اداری',
      sofa: 'مبل و کاناپه',
      'coffee-table': 'میز جلومبلی',
      shelf: 'قفسه و کتابخانه',
      cabinet: 'کابینت و کنسول',
      'display-stand': 'پایه ویترین',
      'retail-shelving': 'رگال و شلف فروشگاهی',
      plant: 'گیاه و گلدان',
      'decor-object': 'مجسمه دکوراتیو',
      'pendant-light': 'چراغ آویز',
      'floor-lamp': 'آباژور ایستاده',
      'wall-light': 'چراغ دیواری',
      rug: 'فرش و قالیچه',
      'reception-accessory': 'مانیتور و تجهیزات کانتر',
    },
    posX: 'موقعیت X',
    posZ: 'موقعیت Z',
    rotationY: 'چرخش Y',
    objectScale: 'مقیاس',
    centerInRoom: 'مرکز اتاق',
    resetPlacement: 'بازنشانی موقعیت',
    showFloorGrid: 'نمایش شبکه کف اتاق',
    showRoomGuides: 'اندازه فاصله تا دیوارها',
    framingModeLabel: 'کادربندی دوربین',
    focusOnFurniture: 'تمرکز روی مبلمان',
    showEntireRoom: 'نمایش کل اتاق',
    cameraPresetsLabel: 'زوایای دوربین',
    camThreeQuarter: 'نمای سه‌ربع',
    camRoomOverview: 'کل اتاق',
    presetNames: {
      'modern-executive-office': 'دفتر مدیریت مدرن',
      'minimalist-office': 'دفتر مینیمال',
      'luxury-office': 'دفتر لوکس',
      'creative-studio': 'استودیو خلاق',
      'home-office': 'دفتر کار خانگی',
      'modern-living-room': 'نشیمن مدرن',
      'luxury-living-room': 'نشیمن لوکس',
      'meeting-room': 'اتاق جلسات',
      'conference-room': 'سالن کنفرانس',
      'corporate-reception-lobby': 'لابی پذیرش شرکتی',
      'modern-retail-store': 'فروشگاه مدرن',
      'luxury-boutique': 'بوتیک لوکس',
      'electronics-store': 'فروشگاه الکترونیک',
      'shopping-mall-reception': 'پذیرش مرکز خرید',
      'beauty-salon-reception': 'پذیرش سالن زیبایی',
      'hotel-reception-lobby': 'لابی پذیرش هتل',
      'restaurant-interior': 'فضای داخلی رستوران',
      'modern-cafe': 'کافه مدرن',
      'exhibition-showroom': 'نمایشگاه و شوروم',
      'commercial-service-counter': 'کانتر خدمات تجاری',
    },
  },
  technicalDrawings: {
    tabs: {
      orthographic: 'نماهای ارتوگرافیک',
      component: 'جزئیات قطعات',
      exploded: 'نمای انفجاری مونتاژ',
      bom: 'لیست قطعات (BOM)',
      documentation: 'مستندات و یادداشت‌های ساخت',
    },
    sidebarTabs: {
      sheet: 'برگه',
      annotations: 'اندازه',
      titleBlock: 'جدول عنوان',
      export: 'PDF',
    },
    controls: {
      settingsBtn: 'تنظیمات نقشه',
      units: 'واحد اندازه‌گذاری',
      paperFormat: 'ابعاد و جهت کاغذ',
      landscape: 'افقی',
      portrait: 'عمودی',
      scale: 'مقیاس مهندسی',
      autoScale: 'تنظیم خودکار',
      manualScale: 'دستی 1:N',
      projectionStandard: 'استاندارد تصویرکردن',
      thirdAngle: 'زاویه سوم',
      firstAngle: 'زاویه اول',
      showDimensions: 'نمایش خطوط اندازه',
      showHiddenLines: 'نمایش خطوط پنهان (خط‌چین)',
      isometricWireframe: 'حالت سیمی ایزومتریک',
      verifiedEnvelope: 'ابعاد کلی تاییدشده مدل',
      componentsCount: 'قطعه مدل‌شده',
    },
    annotations: {
      description:
        'خطوط اندازه دستی یا یادداشت توضیحی را مستقیماً روی نماهای جلو، کنار یا بالا اضافه کنید.',
      targetView: 'نمای هدف',
      views: {
        front: 'جلو',
        side: 'کنار',
        top: 'بالا',
      },
      kind: 'نوع اندازه‌گذاری',
      kinds: {
        horizontal: 'افقی',
        vertical: 'عمودی',
        aligned: 'موازی (هم‌راستا)',
        leader: 'خط راهنما',
      },
      customLabel: 'برچسب دلخواه (اختیاری)',
      labelPlaceholder: 'برای نمایش مقدار اندازه‌گیری خودکار خالی بگذارید...',
      pickPointsBtn: 'انتخاب ۲ نقطه روی نقشه',
      clickFirstPoint: 'نقطه اول را روی نما کلیک کنید...',
      clickSecondPoint: 'نقطه دوم را روی نما کلیک کنید...',
      pickHint: 'دو نقطه را داخل نمای مشخص‌شده انتخاب کنید.',
      cancel: 'لغو',
      listTitle: 'اندازه‌های دستی',
      empty: 'هنوز اندازه دستی اضافه نشده است.',
      remove: 'حذف اندازه',
      autoMeasuredPlaceholder: 'محاسبه خودکار فاصله',
      offset: 'فاصله خط',
    },
    titleBlock: {
      company: 'نام استودیو / کارخانه',
      product: 'نام محصول',
      drawingTitle: 'عنوان نقشه',
      drawingNumber: 'شماره نقشه',
      revision: 'بازنگری',
      date: 'تاریخ صدور',
      drawnBy: 'ترسیم‌کننده',
      generalNotes: 'توضیحات عمومی نقشه',
    },
    export: {
      sectionsTitle: 'صفحات خروجی PDF',
      secMain: 'شیت اصلی نماهای ارتوگرافیک و ایزومتریک',
      secComponents: 'شیت‌های جزئیات تک‌قطعه',
      secExploded: 'نمای انفجاری و لیست شماره‌گذاری',
      secBom: 'جدول BOM و مستندات ساخت',
      vectorNote:
        'خروجی PDF تمام‌برداری چندصفحه‌ای مستقیماً از هندسه ریاضی و بدون اسکرین‌شات سه‌بعدی تولید می‌شود.',
      resetSettings: 'بازنشانی تنظیمات نقشه',
      exportPdfBtn: 'خروجی PDF برداری',
      exportPdfShort: 'PDF',
      exportingBtn: 'در حال تولید PDF...',
    },
    viewer: {
      zoomIn: 'بزرگ‌نمایی',
      zoomOut: 'کوچک‌نمایی',
      fitSheet: 'نمایش کل برگه',
    },
    components: {
      registryTitle: 'فهرست قطعات سازه',
      thickness: 'ضخامت ورق / صفحه',
      unspecified: 'نامشخص در مدل',
      material: 'متریال',
      finish: 'پرداخت سطح',
      area: 'مساحت سطح',
      bendsLabel: 'وضعیت خم‌کاری',
    },
    componentCategories: {
      MAIN_STRUCTURAL_PANEL: 'پشتی سازه‌ای جلو',
      FRONT_DECORATIVE_PANEL: 'پنل چندضلعی نما',
      SIDE_PANEL: 'بال کناری / پایه',
      COUNTERTOP: 'صفحه رویه',
      BASE_PANEL: 'پایه و پاخور',
      SUPPORT_STRUCTURE: 'سازه نگهدارنده',
      DRAWER: 'فایل کشودار',
      SHELF: 'رف و پیشخوان',
      DECORATIVE_TRIM: 'نوار درز / ویترین',
      LED_CHANNEL: 'کانال نور LED',
      BRANDING_ELEMENT: 'لوگو و برندینگ',
    },
    exploded: {
      spacingLabel: 'فاصله تفکیک قطعات',
      limitationNotice:
        'فواصل انفجاری بر اساس ساختار هندسی محاسبه شده‌اند. نوع پیچ، جوش، و ریل کشو در مدل سه‌بعدی تعریف نشده‌اند.',
      hidePart: 'مخفی کردن قطعه در نمای انفجاری',
      showPart: 'نمایش قطعه در نمای انفجاری',
    },
    bom: {
      title: 'لیست قطعات (BOM) و جداول متریال',
      subtitle: 'استخراج‌شده مستقیماً از هندسه پارامتریک و متریال‌های مدل سه‌بعدی.',
      groupAll: 'همه قطعات',
      groupCategory: 'بر اساس دسته‌بندی',
      groupMaterial: 'بر اساس متریال',
      colId: 'کد قطعه',
      colName: 'نام قطعه',
      colCategory: 'دسته',
      colQty: 'تعداد',
      colDims: 'عرض × ارتفاع × عمق',
      colThickness: 'ضخامت',
      colMaterial: 'متریال / پرداخت',
      colArea: 'مساحت',
      colNotes: 'یادداشت',
      materialScheduleTitle: 'خلاصه جدول متریال‌ها',
      thicknessScheduleTitle: 'خلاصه جدول ضخامت‌ها',
      pcs: 'عدد',
    },
    docs: {
      userNotesTitle: 'یادداشت‌های ساخت کاربر',
      userNotesHint:
        'توضیحات کارگاهی، تلرانس‌های ساخت یا نکات اجرایی را در اینجا وارد کنید.',
      userNotesPlaceholder:
        'تلرانس‌های برش لیزر، دستورالعمل جوشکاری، محل عبور کابل‌ها یا شرایط نصب...',
      verifiedTitle: 'داده‌های تاییدشده مدل',
      userDefinedTitle: 'داده‌های واردشده توسط کاربر',
      unavailableTitle: 'داده‌های غیرموجود در مدل سه‌بعدی',
      ledTitle: 'مشخصات کانال نور LED',
      ledPlacement: 'محل نصب',
      ledStripWidth: 'عرض نوار',
      ledEstLength: 'طول تخمینی مسیر',
      ledElectrical: 'مشخصات الکتریکی',
      ledDisabled: 'نورپردازی LED در این پیکربندی غیرفعال است.',
      brandingTitle: 'برنامه ساخت لوگو و تابلو',
      noBranding: 'هیچ لوگوی سفارشی تعریف نشده است.',
    },
  },
  publicView: {
    tabs: {
      models: 'مدل‌ها',
      size: 'ابعاد',
      scene: 'اتاق و فرد',
      light: 'نور',
    },
    modelsTitle: 'انتخاب مدل کانتر',
    sizeTitle: 'تغییر اندازه کانتر',
    resetSize: 'اندازه پیش‌فرض',
    unitLabel: 'واحد',
    personTitle: 'افزودن شخص',
    showPerson: 'نمایش شخص',
    personType: 'نوع مدل',
    personMale: 'آقا',
    personFemale: 'خانم',
    personSeated: 'نشسته',
    personPosition: 'موقعیت',
    posLeft: 'چپ',
    posFront: 'جلو',
    posRight: 'راست',
    posBehind: 'پشت',
    personHeight: 'قد',
    roomTitle: 'محیط اتاق',
    simpleStudio: 'استودیوی ساده',
    roomAll: 'همه اتاق‌ها',
    roomOffice: 'اداری',
    roomRetail: 'فروشگاهی',
    studioMoodTitle: 'نور استودیو',
    darkGallery: 'گالری تیره',
    warmShowroom: 'شوروم گرم',
    roomLightTitle: 'نورپردازی اتاق',
    roomBrightness: 'روشنایی',
    counterLedTitle: 'نور مخفی کانتر',
    counterLedToggle: 'نور LED داخلی',
    ledBrightness: 'شدت نور LED',
    orbitHint: 'برای چرخش بکشید · اسکرول برای بزرگ‌نمایی',
    resetView: 'بازنشانی نما',
    view3D: 'سه‌بعدی',
    viewFront: 'رو‌به‌رو',
    viewSide: 'کناری',
    showRuler: 'اندازه‌ها',
    openControls: 'تنظیمات',
    closeControls: 'بستن',
    showingModels: '{shown} مدل',
    prevModel: 'مدل قبلی',
    nextModel: 'مدل بعدی',
    hidePanel: 'بستن پنل',
    showPanel: 'باز کردن پنل',
    proportionGuide: 'پیش‌نمایش تناسبات',
    atelierTagline: 'سازه‌های معماری فلزی',
    tourButton: 'راهنما',
    tour: {
      skip: 'رد شدن',
      prev: 'قبلی',
      next: 'بعدی',
      finish: 'پایان',
      steps: [
        {
          title: 'دسته‌بندی کانترها',
          description:
            'به‌سرعت میان میزهای پذیرش، کانترهای فروشگاهی، میزهای مدیریت و میزهای هندسی جابه‌جا شوید و مدل مناسب فضای خود را پیدا کنید.',
        },
        {
          title: 'صحنه سه‌بعدی تعاملی',
          description:
            'با کشیدن ماوس یا لمس، دور کانتر بچرخید، با اسکرول بزرگ‌نمایی کنید و نام مدل همراه با ابعاد دقیق را اینجا ببینید.',
        },
        {
          title: 'مشاهده همه ۲۰ مدل',
          description:
            'تمام مدل‌های فلزی چندضلعی را جستجو و مقایسه کنید. با کلیک روی هر کارت، مدل فوراً روی صحنه سه‌بعدی نمایش داده می‌شود.',
        },
        {
          title: 'تغییر اندازه کانتر',
          description:
            'عرض، ارتفاع و عمق را با واحد سانتی‌متر، میلی‌متر یا متر تغییر دهید و پیش‌نمایش زنده تناسبات را هم‌زمان مشاهده کنید.',
        },
        {
          title: 'افزودن شخص و اتاق',
          description:
            'یک مدل انسانی ایستاده یا نشسته برای درک مقیاس واقعی اضافه کنید یا کانتر را در یکی از ۲۰ محیط اداری و فروشگاهی قرار دهید.',
        },
        {
          title: 'نورپردازی و LED',
          description:
            'حالت نور استودیو یا اتاق را تغییر دهید، روشنایی را تنظیم کنید و رنگ و شدت نور مخفی LED کانتر را شخصی‌سازی کنید.',
        },
        {
          title: 'زاویه دوربین و جابه‌جایی سریع',
          description:
            'با دکمه‌های قبلی و بعدی بین مدل‌ها ورق بزنید، نمای روبه‌رو یا کناری را ببینید، خطوط اندازه را روشن کنید یا نما را بازنشانی نمایید.',
        },
        {
          title: 'درخواست پیش‌فاکتور اختصاصی',
          description:
            'هر زمان طراحی دلخواهتان آماده شد، روی این دکمه بزنید تا ابعاد و مدل انتخابی برای استعلام قیمت ثبت شود.',
        },
      ],
    },
  },
};

const AR: TranslationSchema = {
  brandName: 'METAL SIGN',
  brandSubtitle: 'استوديو الأثاث المعدني المضلع ثلاثي الأبعاد',
  languageName: 'العربية',
  dirLabel: 'RTL',
  header: {
    renameProjectHint: 'انقر لإعادة تسمية المشروع',
    undo: 'تراجع',
    redo: 'إعادة',
    reset: 'إعادة ضبط',
    resetTitle: 'إعادة الضبط إلى الإعدادات الافتراضية',
    saved: 'المحفوظات',
    export: 'تصدير',
    requestQuote: 'طلب عرض سعر',
    language: 'اللغة',
    theme: 'المظهر',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    themeSystem: 'النظام',
    workspaceSwitcherLabel: 'وضع مساحة العمل',
    workspace3D: 'استوديو 3D',
    workspaceDrawings: 'الرسومات الهندسية',
    workspace3DShort: '3D',
    workspaceDrawingsShort: 'CAD',
    publicView: 'العرض العام',
    adminStudio: 'لوحة التحكم',
  },
  workspace: {
    collapseConfig: 'طي لوحة الإعدادات',
    expandConfig: 'توسيع لوحة الإعدادات',
    collapseProps: 'طي لوحة الخصائص',
    expandProps: 'توسيع لوحة الخصائص',
    configureTab: 'الإعدادات',
    specsTab: 'المواصفات والقطع',
    configControlsDrawer: 'أدوات التصميم',
    propsDimsDrawer: 'الخصائص والأبعاد',
    closeDrawer: 'إغلاق اللوحة',
    mobileNav: {
      design: 'التصميم',
      branding: 'الشعار',
      materials: 'الخامات',
      lighting: 'الإضاءة',
      scale: 'المقياس',
      environment: 'البيئة',
      more: 'المزيد',
    },
    mobileDesignTabs: {
      presets: 'النماذج',
      dimensions: 'الأبعاد',
      geometry: 'الهندسة',
      panels: 'الأمامية',
      sides: 'الجوانب',
      countertop: 'السطح',
      finishing: 'التشطيب',
    },
    drawerExpand: 'توسيع اللوحة',
    drawerCollapse: 'تصغير اللوحة',
    moreActions: 'المزيد من الإجراءات',
    projectActions: 'إجراءات المشروع والاستوديو',
    specsAndPartTab: 'المواصفات الفنية والجزء المحدد',
    lightingAndAccessories: 'الإضاءة والملحقات',
    accessoriesHeading: 'الملحقات والإكسسوارات',
    save: 'حفظ',
  },
  viewport: {
    orbitHint: 'تدوير: سحب · تكبير: تمرير · تحديد: نقر على اللوح',
    touchOrbitHint: 'اسحب للتدوير · قرّب بإصبعين للتكبير',
    dismissHint: 'إغلاق التلميح',
    edit: 'تعديل',
    clearSelection: 'إلغاء التحديد',
    contextInterrupted: 'انقطع سياق العرض ثلاثي الأبعاد',
    contextSuspended: 'تم إيقاف سياق رسوميات WebGL مؤقتاً بواسطة المتصفح.',
    restoreScene: 'استعادة المشهد ثلاثي الأبعاد',
    dimW: 'العرض',
    dimH: 'الارتفاع',
    dimD: 'العمق',
  },
  toolbar: {
    perspective3D: 'ثلاثي',
    front: 'أمامي',
    side: 'جانبي',
    top: 'علوي',
    resetCamera: 'إعادة ضبط الكاميرا',
    persp: 'منظور',
    ortho: 'متعامد',
    toggleProjection: 'تبديل العرض المنظوري / المتعامد',
    grid: 'الشبكة',
    toggleGrid: 'إظهار أو إخفاء شبكة الأرضية',
    dims: 'الأبعاد',
    toggleDims: 'إظهار أو إخفاء الأبعاد ثلاثية الأبعاد',
    gallery: 'معرض',
    showroom: 'صالة عرض',
    toggleTheme: 'تغيير إضاءة الاستوديو',
    explode: 'تفكيك',
    toggleExplode: 'تبديل العرض المفكك للقطع',
    fitScene: 'إطار المشهد',
    furnitureView: 'الأثاث فقط',
    toggleFraming: 'التبديل بين عرض المشهد الكامل وعرض الأثاث فقط',
  },
  sidebar: {
    configuration: 'التكوين الهندسي',
    facetsUnit: 'أوجه',
    panelsUnit: 'ألواح',
    gapUnit: 'فاصل',
    asymShort: 'لاتماثل',
    on: 'مفعل',
    off: 'متوقف',
    secPresets: '١. النماذج الجاهزة',
    secEnvironment: 'البيئة والغرفة',
    secBranding: 'الشعار والهوية البصرية',
    secScaleEnvironment: 'المقياس والبيئة المحيطة',
    secDimensions: '٢. الأبعاد العامة',
    secGeometry: '٣. الهندسة الرئيسية',
    secFrontPanels: '٤. الألواح الأمامية',
    secSidePanels: '٥. الألواح الجانبية',
    secCountertop: '٦. السطح العلوي',
    secMaterials: '٧. الخامات والألوان',
    secLighting: '٨. إضاءة LED',
    secAccessories: '٩. الملحقات',
    secFinishing: '١٠. تفاصيل التشطيب',
  },
  brandingPanel: {
    addTextLogo: 'إضافة شعار نصي',
    uploadLogoImage: 'رفع صورة الشعار',
    dragIn3D: 'تحريك بالمشهد ٣D',
    pickSurfaceOnModel: 'تحديد السطح',
    dragModeHint: 'اسحب الشعار مباشرة على سطح الأثاث',
    pickSurfaceHint: 'انقر على أحد الأسطح المظللة لوضع الشعار',
    done: 'تم',
    missingSurfaceWarning:
      'عنصر شعار واحد أو أكثر مرتبط بسطح تم إخفاؤه بعد تغيير الأبعاد أو الهندسة.',
    reattachAll: 'إعادة التثبيت على السطح النشط',
    emptyTitle: 'لم يتم إضافة شعارات بعد',
    emptySubtitle:
      'أضف حروفاً معدنية ثلاثية الأبعاد أو إضاءة خلفية، أو ارفع شعارك بصيغة PNG/SVG.',
    elementsList: 'عناصر الشعار',
    hideElement: 'إخفاء الشعار',
    showElement: 'إظهار الشعار',
    duplicate: 'تكرار الشعار',
    delete: 'حذف الشعار',
    elementName: 'اسم العنصر',
    textContentGroup: 'محتوى النص',
    textPlaceholder: 'أدخل اسم العلامة التجارية أو النص...',
    textAlignment: 'محاذاة النص',
    fontSize: 'حجم الخط',
    letterSpacing: 'تباعد الحروف',
    lineSpacing: 'تباعد الأسطر',
    imageContentGroup: 'ملف الشعار',
    replaceImage: 'استبدال الملف',
    baseSize: 'عرض الشعار',
    imageOpacity: 'الشفافية',
    imageRenderMode: 'وضع الإسقاط',
    flatTexture: 'نسيج مسطح',
    decalProjection: 'إسقاط ملصق',
    typographyGroup: 'الخطوط والطباعة',
    uploadFont: 'رفع خط',
    fontCategories: {
      all: 'الكل',
      'geometric-sans': 'هندسي',
      'modern-sans': 'حديث',
      'elegant-serif': 'سيريف فاخر',
      industrial: 'صناعي',
      minimal: 'بسيط',
      display: 'عريض',
      custom: 'مخصص',
    },
    executionStyleGroup: 'أسلوب تنفيذ الشعار',
    fabricationReadyBadge: 'جاهز للتصنيع',
    visualPreviewBadge: 'معاينة بصرية',
    styles: {
      'flat-vinyl': 'طباعة / فينيل مسطح',
      engraved: 'نقش وحفر ليزري',
      'raised-3d': 'حروف بارزة ثلاثية الأبعاد',
      'metallic-3d': 'حروف معدنية بارزة',
      backlit: 'شعار مضيء خلفياً',
      stencil: 'قص استنسل / مفرغ',
    },
    extrusionDepth: 'عمق البروز',
    edgeBevel: 'شطف الحواف',
    darkerEtch: 'حفر داكن',
    lighterEtch: 'حفر فاتح',
    ledColor: 'لون إضاءة الخلفية',
    ledIntensity: 'شدة إضاءة LED',
    haloSpread: 'انتشار الهالة',
    finishMaterial: 'تشطيب الشعار',
    customColor: 'لون مخصص',
    finishes: {
      'champagne-gold': 'ذهبي',
      'brushed-silver': 'فضي مصقول',
      'polished-silver': 'كروم لامع',
      bronze: 'برونزي',
      copper: 'نحاسي',
      gunmetal: 'غان ميتال',
      'matte-black': 'أسود مطفي',
      'matte-white': 'أبيض مطفي',
    },
    placementGroup: 'السطح والموضع',
    targetSurface: 'السطح المرتبط',
    quickAlign: 'محاذاة سريعة',
    aligns: {
      center: 'وسط',
      'top-center': 'أعلى',
      'bottom-center': 'أسفل',
      left: 'يسار',
      right: 'يمين',
    },
    posX: 'إزاحة X',
    posY: 'إزاحة Y',
    surfaceOffset: 'البعد عن السطح',
    rotation: 'الدوران',
    scaleGroup: 'الحجم والتناسب',
    lockAspect: 'قفل النسبة',
    uniformScale: 'مقياس موحد',
    widthScale: 'مقياس العرض',
    heightScale: 'مقياس الارتفاع',
    surfaceFrontPanel: 'اللوح الأمامي',
    surfaceSideLeft: 'اللوح الجانبي الأيسر',
    surfaceSideRight: 'اللوح الجانبي الأيمن',
    surfaceCountertop: 'السطح العلوي',
    surfaceCore: 'الواجهة الهيكلية',
    surfaceMissingTag: 'غير متصل',
    defaultTextName: 'شعار نصي',
    defaultImageName: 'شعار مرفوع',
    uploadFailed: 'تعذر تحميل ملف الصورة.',
    fontUploadFailed: 'تعذر تحميل ملف الخط المخصص.',
  },
  scalePanel: {
    summaryOff: 'إيقاف',
    summaryHumanOnly: 'نموذج بشري',
    summaryChairsOnly: '{count} كراسي',
    summaryBoth: 'إنسان + {count} كراسي',
    groupHuman: 'المرجع البشري',
    showHuman: 'إظهار النموذج البشري',
    humanModel: 'النموذج المرجعي',
    humanModels: {
      'standing-male': 'رجل بالغ واقف',
      'standing-female': 'امرأة بالغة واقفة',
      'seated-adult': 'شخص بالغ جالس',
      'standing-silhouette': 'مجسم واقف محايد',
      'seated-silhouette': 'مجسم جالس محايد',
    },
    pose: 'الوضعية',
    poses: {
      standing: 'واقف',
      seated: 'جالس',
    },
    position: 'موقع التموضع',
    positions: {
      'front-left': 'أمام يسار',
      'front-center': 'أمام وسط',
      'front-right': 'أمام يمين',
      'left-side': 'الجانب الأيسر',
      'right-side': 'الجانب الأيمن',
      behind: 'خلف',
    },
    height: 'الطول المرجعي',
    seatedApproxNote: 'طول توضيحي (~٩٠ سم ارتفاع الجلوس فوق المقعد)',
    offsetX: 'تحريك يمين / يسار',
    offsetZ: 'تحريك أمام / خلف',
    rotation: 'تدوير الشخص',
    resetHuman: 'إعادة ضبط الموضع',
    groupChairs: 'الكراسي',
    showChairs: 'إظهار الكراسي المرجعية',
    chairType: 'نوع الكرسي',
    chairTypes: {
      'modern-office-chair': 'كرسي مكتب حديث',
      'minimalist-visitor-chair': 'كرسي زوار بسيط',
      'executive-office-chair': 'كرسي تنفيذي فاخر',
      'bar-stool': 'كرسي بار مرتفع',
      'dining-chair': 'كرسي طعام',
      'modern-counter-stool': 'كرسي كونتر حديث',
    },
    chairCount: 'عدد الكراسي',
    chairOffsetX: 'إزاحة الكراسي X',
    chairOffsetZ: 'إزاحة الكراسي Z',
    chairRotation: 'تدوير الكراسي',
    resetChairs: 'إعادة ضبط الكراسي',
    groupDimensions: 'الأبعاد والإرشادات',
    showGuides: 'إظهار خطوط الأبعاد',
    showHumanHeight: 'إظهار طول الشخص',
    showFurnitureDims: 'إظهار قياسات الأثاث',
    showErgoGuides: 'الإرشادات المريحة',
    ergoDisclaimer: 'علامات مرجعية فقط — لا تغير أبعاد الأثاث.',
    measurementUnit: 'وحدة القياس',
    ergoStandingCounter: 'مرجع الكونتر الواقف',
    ergoDeskTable: 'مرجع المكتب / الطعام',
    ergoCoffeeTable: 'مرجع طاولة القهوة',
    ergoChairSeat: 'مرجع ارتفاع المقعد',
    humanBadge: 'الطول',
    seatedBadge: 'جالس',
    seatLabel: 'المقعد',
    countertopLabel: 'السطح',
    groupScene: 'المشهد والإطار',
    showGrid: 'إظهار شبكة الأرضية',
    showFloor: 'إظهار أرضية الاستوديو',
    showShadows: 'إظهار الظلال',
    fitEntireScene: 'إظهار المشهد كاملاً',
    furnitureOnlyView: 'عرض الأثاث فقط',
  },
  presetsPanel: {
    searchPlaceholder: 'ابحث في ٢٠ تصميماً جاهزاً...',
    clearSearch: 'مسح البحث',
    all: 'الكل',
    reception: 'استقبال',
    retail: 'تجزئة',
    desk: 'مكاتب',
    table: 'طاولات',
    showingCount: 'عرض {shown} من أصل {total} تصميماً',
    clickToLoad: 'انقر للتحميل في العرض ثلاثي الأبعاد',
    noMatches: 'لا توجد تصاميم مطابقة لـ "{query}".',
    active: 'نشط',
    select: 'اختيار',
  },
  dimensionsPanel: {
    width: 'العرض الإجمالي',
    height: 'الارتفاع الإجمالي',
    depth: 'العمق الإجمالي',
    baseHeight: 'ارتفاع القاعدة السفلية',
  },
  geometryPanel: {
    foldTessellation: 'تقسيم الطيات الهندسية',
    origamiPlanes: 'ألواح أوريغامي',
    crystallineFacets: 'أوجه بلورية',
    facadePattern: 'نمط الواجهة',
    zigzag: 'متعرج',
    wave: 'متموج',
    modular: 'معياري',
    asymmetry: 'اللاتماثل المعماري',
    frontRake: 'زاوية ميل الواجهة',
    cornerBevel: 'شدة شطف الحواف',
  },
  frontPanelsPanel: {
    facetCount: 'عدد الأوجه الأمامية',
    foldAngle: 'زاوية طي الأوجه',
    reliefDepth: 'عمق بروز اللوح',
    selectIndividual: 'تحديد لوح منفرد',
    clearCustom: 'مسح {count} تخصيص',
  },
  sidePanelsPanel: {
    wingProfile: 'شكل الجناح الجانبي',
    wingAngle: 'زاوية الجناح الجانبي',
    shapes: {
      faceted: 'مضلع',
      angular: 'زاوي',
      tapered: 'مستدق',
      vertical: 'عمودي',
      open: 'مفتوح',
    },
  },
  countertopPanel: {
    topProfile: 'مقطع السطح العلوي',
    slabThickness: 'سماكة اللوح',
    frontOverhang: 'البروز الأمامي',
    profiles: {
      chamfered: 'مشطوف',
      straight: 'مستقيم',
      polygonal: 'مضلع',
      hexagonal: 'سداسي',
      octagonal: 'ثماني',
    },
  },
  materialsPanel: {
    targetComponent: 'الجزء المستهدف',
    targets: {
      primaryFacade: 'الواجهة الرئيسية',
      accentFacade: 'الأوجه المميزة',
      countertop: 'السطح العلوي',
      sidePanels: 'الأجنحة الجانبية',
      base: 'القاعدة السفلية',
      core: 'الهيكل الداخلي',
    },
    accentDistribution: 'توزيع اللون المميز',
    accentNone: 'بدون',
    accentHero: 'مركزي',
    accentAlt: 'متناوب',
    accentCluster: 'عنقودي',
    anchorPanel: 'رقم اللوح المرجعي',
    materialLibrary: 'مكتبة الخامات',
    categories: {
      all: 'الكل',
      metal: 'معادن',
      'painted-metal': 'طلاء معدني',
      wood: 'أخشاب',
      stone: 'أحجار',
      custom: 'مخصص',
    },
    advancedControls: 'إعدادات الخامة المتقدمة',
    surfaceColor: 'اللون الأساسي',
    metallic: 'المعدنية',
    roughness: 'الخشونة',
    reflectivity: 'الانعكاس',
    clearcoat: 'الطبقة اللامعة',
    textureScale: 'مقياس النسيج',
    textureIntensity: 'شدة النسيج',
    surfaceTexture: 'ملمس السطح',
    textures: {
      none: 'أملس',
      'brushed-metal': 'معدن مصقول',
      'powder-coat': 'طلاء مطفي',
      'wood-grain': 'عروق خشب',
      'marble-vein': 'عروق رخام',
      'granite-speckle': 'حبيبات غرانيت',
      'travertine-pores': 'مسام ترافرتين',
      'concrete-mineral': 'خرسانة معمارية',
    },
  },
  lightingPanel: {
    integratedLed: 'شريط إضاءة LED مدمج',
    ledPlacement: 'موضع إضاءة LED',
    positions: {
      'under-base': 'أسفل القاعدة',
      'under-counter': 'أسفل السطح',
      'base-and-counter': 'القاعدة والسطح',
      'panel-seams': 'فواصل الألواح',
    },
    colorTemp: 'درجة حرارة اللون',
    warmWhite: 'دافئ 3000K',
    neutralWhite: 'محايد 4000K',
    coolWhite: 'بارد 6000K',
    rgbColor: 'لون الإضاءة RGB',
    intensity: 'شدة الإضاءة',
    stripWidth: 'عرض شريط الإضاءة',
  },
  accessoriesPanel: {
    transactionRiser: 'رف معاملات علوي',
    transactionRiserHint: 'بروز علوي مرتفع للزوار',
    riserElevation: 'ارتفاع الرف العلوي',
    bagShelf: 'حافة حقائب الزوار',
    bagShelfHint: 'رف فولاذي أمامي بارز',
    displayVitrine: 'حوض عرض زجاجي',
    displayVitrineHint: 'صينية عرض مدمجة تحت الزجاج',
    storagePedestal: 'وحدة أدراج الموظفين',
    storagePedestalHint: 'خزانة فولاذية بـ ٣ أدراج',
    cableGrommet: 'ممر كابلات مؤكسد',
    cableGrommetHint: 'مخرج طاقة وبيانات مستوٍ',
  },
  finishingPanel: {
    seamGap: 'فجوة الفاصل بين الألواح',
    shadowTrim: 'بطانة ظل الفواصل الغائرة',
    levelingFeet: 'أرجل تسوية ميكانيكية',
    chamferPolish: 'طلاء لامع للحواف المشطوفة',
  },
  propertiesSidebar: {
    title: 'الخصائص والمواصفات',
    selectedComponent: 'الجزء المحدد',
    clearSelection: 'إلغاء التحديد',
    panelZOffset: 'إزاحة عمق اللوح',
    panelPitchTilt: 'ميلان اللوح العمودي',
    resetPanelOverride: 'إعادة ضبط اللوح',
    assignSurfaceMaterial: 'تعيين خامة السطح',
    customTint: 'لون مخصص',
    customFinish: 'تشطيب مخصص',
    emptySelectionHint:
      'انقر على أي لوح مضلع أو سطح علوي أو جناح جانبي أو قاعدة في المشهد ثلاثي الأبعاد لفحصه وتخصيصه بشكل منفرد.',
    overallEnvelope: 'الأبعاد الخارجية الإجمالية',
    width: 'العرض',
    height: 'الارتفاع',
    depth: 'العمق',
    facadeClearHeight: 'الارتفاع الصافي للواجهة',
    estWeight: 'الوزن التقديري',
    countertopAndBase: 'السطح العلوي والقاعدة',
    countertopSpan: 'مساحة السطح العلوي',
    slabThickness: 'سماكة السطح',
    basePlinth: 'القاعدة السفلية',
    plinthHeight: 'ارتفاع القاعدة',
    totalFacetArea: 'المساحة الكلية للأوجه',
    materialSchedule: 'جدول الخامات',
    primary: 'الأساسية',
    accent: 'المميزة',
    countertop: 'السطح العلوي',
    ledStrip: 'شريط LED',
    disabled: 'معطل',
    panelSchedule: 'جدول الألواح المضلعة',
    pcs: 'قطعة',
    accentBadge: 'مميز',
  },
  parts: {
    frontFacetPrefix: 'الوجه الأمامي F-',
    countertopSlab: 'السطح العلوي',
    leftWing: 'الجناح الجانبي الأيسر',
    rightWing: 'الجناح الجانبي الأيمن',
    basePlinth: 'القاعدة الإنشائية',
    innerCarcass: 'الهيكل الداخلي',
  },
  categories: {
    'reception-desk': 'كونتر استقبال',
    'office-counter': 'كونتر مكتبي',
    'retail-counter': 'كونتر مبيعات',
    'office-desk': 'مكتب عمل',
    'polygonal-table': 'طاولة مضلعة',
    custom: 'تصميم مخصص',
  },
  units: {
    cm: 'سم',
    mm: 'مم',
    m: 'م',
    kg: 'كغ',
    m2: 'م²',
    deg: '°',
  },
  savedModal: {
    title: 'التصاميم المحفوظة وملفات المشاريع',
    subtitle: 'احفظ محلياً في المتصفح، أو انسخ التصاميم، أو استورد ملف JSON.',
    close: 'إغلاق المحفوظات',
    saveAs: 'حفظ التصميم الحالي باسم',
    projectNamePlaceholder: 'اسم المشروع...',
    saveBtn: 'حفظ التصميم',
    savedToast: 'تم حفظ "{name}" محلياً.',
    emptyState:
      'لا توجد تصاميم محفوظة بعد. احفظ إعداداتك الحالية أعلاه لبناء مكتبتك.',
    facetsLabel: 'أوجه',
    load: 'تحميل',
    duplicate: 'تكرار التصميم',
    delete: 'حذف التصميم',
    importJson: 'استيراد JSON',
    invalidJson: 'ملف JSON غير صالح.',
  },
  exportModal: {
    title: 'تصدير التصميم والمواصفات الفنية',
    subtitle: 'قم بتنزيل صورة PNG ثلاثية الأبعاد، أو مخطط JSON، أو طباعة ورقة المواصفات.',
    close: 'إغلاق نافذة التصدير',
    previewUnavailable: 'لقطة المعاينة ثلاثية الأبعاد غير متاحة',
    specSubtitle: 'المواصفات الهندسية والمعمارية',
    frontFacets: 'الأوجه الأمامية',
    panelsWord: 'ألواح',
    primaryFinish: 'التشطيب الأساسي',
    accentFinish: 'التشطيب المميز',
    countertop: 'السطح العلوي',
    ledIllumination: 'إضاءة LED',
    none: 'لا يوجد',
    estWeight: 'الوزن التقديري للتصنيع',
    printSpec: 'طباعة المواصفات',
    exportJson: 'تصدير JSON',
    downloadPng: 'تنزيل PNG',
    brandingSchedule: 'جدول الشعارات والهوية البصرية',
    brandingSurface: 'السطح',
    brandingStyle: 'الأسلوب',
    brandingSize: 'الحجم / العمق',
    openTechDrawings: 'الرسومات الهندسية / PDF',
  },
  quoteModal: {
    title: 'طلب عرض سعر تصنيع',
    subtitle: 'راجع مواصفات القطعة المضلعة المخصصة وأرسلها للتسعير الهندسي.',
    close: 'إغلاق نافذة عرض السعر',
    preparedTitle: 'تم إعداد طلب عرض السعر',
    preparedTextA: 'تم تسجيل مواصفات التصميم لمشروع',
    preparedTextB: 'تحت الرقم المرجعي',
    preparedTextC:
      'سيقوم فريق التصنيع في Metal Sign بمراجعة التفاصيل الفنية والرد بعرض سعر مخصص.',
    returnBtn: 'العودة إلى المصمم',
    previewCaptured: 'تم التقاط المعاينة ثلاثية الأبعاد',
    dimensionsLabel: 'الأبعاد (عرض×ارتفاع×عمق)',
    panelConfigLabel: 'تكوين الألواح',
    foldWord: 'طي',
    sidesWord: 'الجوانب',
    primaryMaterial: 'الخامة الأساسية',
    accentMaterial: 'الخامة المميزة',
    countertop: 'السطح العلوي',
    ledLighting: 'إضاءة LED',
    disabled: 'معطلة',
    accessoriesTrim: 'الملحقات والتفاصيل',
    standardShell: 'هيكل قياسي',
    brandingSummary: 'الشعار المخصص',
    noBranding: 'بدون شعار مخصص',
    customerName: 'اسم العميل *',
    customerPlaceholder: 'أحمد المنصور',
    company: 'المكتب / الشركة (اختياري)',
    companyPlaceholder: 'مجموعة المنصور المعمارية',
    phone: 'رقم الهاتف *',
    phonePlaceholder: '+971 50 000 0000',
    email: 'البريد الإلكتروني *',
    emailPlaceholder: 'info@studio.com',
    notes: 'ملاحظات إضافية ومتطلبات الموقع',
    notesPlaceholder: 'تفاصيل التوصيل، فتحات الكابلات، الجدول الزمني، أو عينات الخامات...',
    validationError: 'يرجى إدخال الاسم والبريد الإلكتروني ورقم الهاتف.',
    cancel: 'إلغاء',
    submit: 'إرسال طلب التسعير',
    submitting: 'جارٍ الإرسال...',
    riserItem: 'رف معاملات علوي (+{h} سم)',
    grommetItem: 'ممر كابلات مؤكسد',
    bagShelfItem: 'حافة حقائب الزوار',
    pedestalItem: 'وحدة أدراج بـ ٣ طبقات',
  },
  materials: {
    'matte-black-metal': 'طلاء بودرة أسود مطفي',
    'satin-black': 'أسود ساتان',
    'graphite-metal': 'غرافيت محبب',
    'brushed-stainless': 'ستانلس ستيل مصقول',
    'polished-stainless': 'ستانلس ستيل لامع',
    'brushed-gold': 'ذهبي شامبانيا',
    'bronze-metal': 'برونز مصقول',
    'copper-metal': 'نحاس معماري',
    'anodized-aluminum': 'ألمنيوم مؤكسد',
    gunmetal: 'معدن غان ميتال',
    'matte-white-metal': 'طلاء بودرة أبيض مطفي',
    'warm-ivory': 'عاجي دافئ',
    'architectural-beige': 'بيج معماري',
    'deep-forest-green': 'أخضر غابات داكن',
    'deep-navy': 'أزرق كحلي داكن',
    terracotta: 'تيراكوتا',
    'natural-wood': 'بلوط طبيعي',
    'dark-wood': 'جوز داكن',
    'smoked-oak': 'بلوط مدخن',
    'american-walnut': 'جوز أمريكي',
    'natural-ash': 'خشب دردار طبيعي',
    'dark-wenge': 'وينجي داكن',
    'carrara-marble': 'رخام كرارا الأبيض',
    marble: 'رخام نيرو ماركينا',
    'black-granite': 'غرانيت أسود',
    travertine: 'حجر ترافرتين',
    concrete: 'خرسانة معمارية',
    'dark-engineered-stone': 'حجر هندسي داكن',
    'tempered-glass': 'زجاج مقوى مدخن',
  },
  presets: {
    'obsidian-reception': {
      name: 'استقبال أوبسيديان',
      subtitle: 'فولاذ أسود مطفي بأوجه مثلثة غير متماثلة عميقة وإضاءة أرضية دافئة',
    },
    'arctic-reception': {
      name: 'استقبال أركتيك',
      subtitle: 'واجهة بيضاء مطفية نظيفة مع حواف مشطوفة دقيقة وإضاءة بيضاء محايدة',
    },
    'royal-facet': {
      name: 'رويال فاسيت',
      subtitle: 'أسود مطفي مع برونز مصقول بواجهة بلورية متعددة الطبقات وإضاءة تاج دافئة',
    },
    'titanium-edge': {
      name: 'تيتانيوم إيدج',
      subtitle: 'ألواح معدنية مصقولة بزوايا حادة ومقطع مشطوف مع إضاءة باردة',
    },
    'dynamic-wave': {
      name: 'الموجة الديناميكية',
      subtitle: 'أوجه متموجة متناوبة الارتفاع مع إضاءة خلفية بين فواصل الألواح',
    },
    'wood-fusion': {
      name: 'اندماج الخشب والمعدن',
      subtitle: 'هيكل معدني أسود مطفي مقترن بأجنحة خشب البلوط الطبيعي وإضاءة دافئة',
    },
    'compact-studio': {
      name: 'استوديو مدمج',
      subtitle: 'كونتر أوريغامي موفر للمساحة غير متماثل مصمم للاستوديوهات الحديثة',
    },
    'grand-corporate': {
      name: 'استقبال الشركات الكبير',
      subtitle: 'كونتر ردهة عريض مع رف معاملات علوي وتطعيمات ذهبية مصقولة',
    },
    'retail-vertex': {
      name: 'ريتيل فيرتكس',
      subtitle: 'كونتر مبيعات غرافيت داكن مع وجه مركزي نحاسي ذهبي عالي التباين',
    },
    'cafe-geometry': {
      name: 'هندسة المقهى',
      subtitle: 'سطح خشب داكن وهيكل خدمة برونزي مطوي مع رف أمامي للحقائب',
    },
    'diamond-display': {
      name: 'منصة عرض الماس',
      subtitle: 'واجهة عرض للبيع بالتجزئة مع سطح زجاجي مدخن وحوض عرض مضاء',
    },
    'info-point': {
      name: 'نقطة المعلومات',
      subtitle: 'كونتر استعلامات مدمج ثنائي اللون بالأسود المطفي مع وجه ذهبي مميز',
    },
    'executive-blade': {
      name: 'المكتب التنفيذي بليد',
      subtitle: 'مكتب تنفيذي بمساحة أرجل مفتوحة على دعامات فولاذية مطوية مائلة',
    },
    'industrial-workstation': {
      name: 'محطة عمل صناعية',
      subtitle: 'مكتب استوديو من الفولاذ الغرافيتي بأرجل هيكلية قطرية معيارية',
    },
    'cyber-desk': {
      name: 'مكتب سايبر',
      subtitle: 'مكتب عمل مستقبلي أسود مطفي بأرجل زاوية حادة وإضاءة سماوية باردة',
    },
    'vertex-conference': {
      name: 'طاولة اجتماعات فيرتكس',
      subtitle: 'طاولة مؤتمرات ثمانية بطول ٣ أمتار فوق ركيزتين معدنيتين مضلعتين',
    },
    'prism-coffee': {
      name: 'طاولة قهوة بريزم',
      subtitle: 'طاولة ضيافة منخفضة مضلعة من المعدن المصقول فوق قاعدة غائرة',
    },
    'hexa-side-table': {
      name: 'طاولة جانبية سداسية',
      subtitle: 'سطح سداسي هندسي مدمج متوازن فوق عمود معدني مشطوف',
    },
    'polygon-dining': {
      name: 'طاولة طعام بوليجون',
      subtitle: 'طاولة طعام معمارية تجمع بين خشب الجوز المدخن وقاعدة فولاذية بشكل V',
    },
    'sculpt-console': {
      name: 'كونسول منحوت',
      subtitle: 'كونسول معرض رفيع بسطح رخامي فوق شريط معدني مطوي غير متماثل',
    },
  },
  facadePatterns: {
    zigzag: 'متعرج',
    wave: 'متموج',
    modular: 'معياري',
  },
  environmentPanel: {
    studioDefault: 'الاستوديو الافتراضي',
    studioDefaultDesc: 'خلفية استوديو محايدة نظيفة دون جدران محيطة',
    roomEnvironment: 'غرفة ومتجر',
    resetRoom: 'إعادة الغرفة للإعداد الافتراضي',
    resetRoomShort: 'إعادة ضبط',
    enableRoomPrompt: 'تفعيل بيئة الغرفة والمتجر ثلاثية الأبعاد',
    roomFitWarningTitle: 'أبعاد الأثاث تتجاوز المساحة الداخلية للغرفة',
    roomFitOverflowDesc:
      'مساحة الأثاث ({w}×{d}×{h} مم) أكبر من أبعاد الغرفة الحالية.',
    roomFitBoundaryDesc:
      'يتداخل الأثاث مع أحد جدران الغرفة أو يتجاوز حدودها.',
    subPresets: 'البيئات',
    subDimensions: 'الأبعاد',
    subArchitecture: 'المعمار',
    subStyle: 'الطراز',
    subSurfaces: 'الأسطح',
    subLighting: 'الإضاءة',
    subObjects: 'العناصر',
    subPlacement: 'الموضع',
    subCamera: 'الكاميرا',
    searchPlaceholder: 'ابحث في ٢٠ بيئة مكتبية وتجارية...',
    catAll: 'الكل (٢٠)',
    catResidentialOffice: 'مكاتب وسكن',
    catCommercialRetail: 'متاجر وتجارة',
    defaultTag: 'افتراضي',
    objectsUnit: 'عناصر',
    noPresetsFound: 'لم يتم العثور على بيئات مطابقة.',
    roomWidth: 'عرض الغرفة',
    roomLength: 'طول الغرفة',
    ceilingHeight: 'ارتفاع السقف',
    wallThickness: 'سمك الجدار',
    syncFloorToRoom: 'مطابقة الأرضية مع حدود الغرفة',
    floorWidth: 'عرض الأرضية',
    floorLength: 'طول الأرضية',
    openWallsTitle: 'الجدران المفتوحة / المقطعية',
    openWallsHint: 'افتح الجدران للحصول على رؤية واضحة للكاميرا من الداخل.',
    wallNames: {
      front: 'أمامي',
      back: 'خلفي',
      left: 'يسار',
      right: 'يمين',
      ceiling: 'السقف',
    },
    ceilingStyle: 'نمط السقف المعماري',
    ceilingColor: 'السقف',
    ceilingAccent: 'التفاصيل',
    ceilingStyles: {
      standard: 'سقف مسطح قياسي',
      'false-ceiling': 'سقف مستعار بإضاءة مخفية',
      'exposed-industrial': 'سقف صناعي مكشوف',
      'decorative-panels': 'شرائح خشبية ديكورية',
      'recessed-lighting': 'إضاءة غائرة (سبوت لايت)',
      'track-lighting': 'إضاءة مسار تجارية',
    },
    openingsTitle: 'الأبواب والنوافذ والقواطع',
    openingTypes: {
      window: 'نافذة',
      door: 'باب',
      'glass-partition': 'قاطع زجاجي',
      'storefront-glass': 'واجهة متجر زجاجية',
    },
    openingWidth: 'عرض الفتحة',
    openingHeight: 'ارتفاع الفتحة',
    openingOffset: 'الإزاحة الأفقية',
    sillHeight: 'ارتفاع العتبة',
    removeOpening: 'إزالة الفتحة',
    noOpenings: 'لم تتم إضافة فتحات بعد.',
    styleNote:
      'يحدّث طراز التصميم الداخلي الجدران والأرضية والسقف والإضاءة دون تغيير الأثاث.',
    styles: {
      minimalist: 'بسيط (مينيمال)',
      modern: 'عصري (مودرن)',
      luxury: 'فاخر',
      industrial: 'صناعي',
      scandinavian: 'اسكندنافي',
      contemporary: 'معاصر',
      classic: 'كلاسيكي',
      corporate: 'مؤسسي',
      'boutique-retail': 'بوتيك وتجزئة فاخرة',
    },
    wallFinish: 'خامة ولون الجدار',
    wallMaterials: {
      'painted-drywall': 'طلاء معماري',
      'architectural-concrete': 'خرسانة معمارية',
      'exposed-brick': 'طوب مكشوف',
      'decorative-panels': 'ألواح ديكورية',
      'wood-slats': 'شرائح خشبية',
      'marble-stone': 'رخام وحجر',
      'textured-wallpaper': 'ورق جدران',
      'glass-partition-wall': 'جدار زجاجي',
    },
    wallColor: 'الجدار',
    accentWallColor: 'جدار التمييز',
    accentWallSide: 'جهة جدار التمييز',
    floorFinish: 'خامة ومقياس الأرضية',
    floorMaterials: {
      'polished-concrete': 'خرسانة مصقولة',
      'natural-wood': 'خشب طبيعي',
      'oak-flooring': 'أرضية بلوط',
      'marble-floor': 'رخام',
      'ceramic-tiles': 'بلاط سيراميك',
      'porcelain-tiles': 'ألواح بورسلين',
      'woven-carpet': 'سجاد مكتبي',
      'dark-stone': 'حجر داكن',
    },
    floorColor: 'الأرضية',
    skirtingColor: 'النعلات',
    tilePlankScale: 'مقياس البلاط / الخشب',
    floorRoughness: 'خشونة / لمعان الأرضية',
    lightingPresets: {
      'natural-daylight': 'ضوء النهار الطبيعي',
      'warm-interior': 'إضاءة داخلية دافئة',
      'neutral-office': 'إضاءة مكتبية محايدة',
      'cool-commercial': 'إضاءة تجارية باردة',
      evening: 'أجواء مسائية',
      mixed: 'إضاءة معمارية مختلطة',
    },
    lightIntensity: 'الشدة الإجمالية',
    colorTemp: 'درجة حرارة اللون',
    sunIntensity: 'شدة ضوء الشمس',
    sunAzimuth: 'زاوية الشمس الأفقية',
    sunElevation: 'ارتفاع الشمس',
    ambientIllumination: 'الإضاءة المحيطة',
    shadowSoftness: 'نعومة الظلال',
    exposure: 'التعريض الضوئي',
    addInteriorObject: 'إضافة عنصر داخلي',
    sceneObjectsList: 'العناصر في الغرفة',
    hideObject: 'إخفاء العنصر',
    showObject: 'إظهار العنصر',
    duplicateObject: 'تكرار',
    removeObject: 'حذف',
    noObjects: 'لا توجد عناصر إضافية في هذه الغرفة.',
    objectTypes: {
      'office-chair': 'كرسي مكتب',
      sofa: 'أريكة / كنبة',
      'coffee-table': 'طاولة قهوة',
      shelf: 'وحدة رفوف',
      cabinet: 'خزانة جانبية',
      'display-stand': 'منصة عرض',
      'retail-shelving': 'أرفف متجر حائطية',
      plant: 'نبتة داخلية',
      'decor-object': 'تحفة ديكورية',
      'pendant-light': 'إنارة معلقة',
      'floor-lamp': 'مصباح أرضي',
      'wall-light': 'إنارة جدارية',
      rug: 'سجادة أرضية',
      'reception-accessory': 'شاشة وملحقات استقبال',
    },
    posX: 'الموضع X',
    posZ: 'الموضع Z',
    rotationY: 'الدوران Y',
    objectScale: 'المقياس',
    centerInRoom: 'توسيط في الغرفة',
    resetPlacement: 'إعادة تعيين الموضع',
    showFloorGrid: 'إظهار شبكة الأرضية',
    showRoomGuides: 'إظهار مسافات الجدران',
    framingModeLabel: 'إطار الكاميرا',
    focusOnFurniture: 'التركيز على الأثاث',
    showEntireRoom: 'إظهار الغرفة بالكامل',
    cameraPresetsLabel: 'زوايا العرض',
    camThreeQuarter: 'منظور ٣/٤',
    camRoomOverview: 'الغرفة',
    presetNames: {
      'modern-executive-office': 'مكتب تنفيذي حديث',
      'minimalist-office': 'مكتب بسيط',
      'luxury-office': 'مكتب فاخر',
      'creative-studio': 'استوديو إبداعي',
      'home-office': 'مكتب منزلي',
      'modern-living-room': 'غرفة معيشة حديثة',
      'luxury-living-room': 'غرفة معيشة فاخرة',
      'meeting-room': 'غرفة اجتماعات',
      'conference-room': 'قاعة مؤتمرات',
      'corporate-reception-lobby': 'بهو استقبال شركة',
      'modern-retail-store': 'متجر تجزئة حديث',
      'luxury-boutique': 'بوتيك فاخر',
      'electronics-store': 'متجر إلكترونيات',
      'shopping-mall-reception': 'استقبال مركز تسوق',
      'beauty-salon-reception': 'استقبال صالون تجميل',
      'hotel-reception-lobby': 'بهو استقبال فندق',
      'restaurant-interior': 'تصميم داخلي لمطعم',
      'modern-cafe': 'مقهى حديث',
      'exhibition-showroom': 'معرض وصالة عرض',
      'commercial-service-counter': 'كونتر خدمات تجارية',
    },
  },
  technicalDrawings: {
    tabs: {
      orthographic: 'المساقط المتعامدة',
      component: 'تفاصيل الأجزاء',
      exploded: 'التفكيك التجميعي',
      bom: 'قائمة المواد (BOM)',
      documentation: 'ملاحظات ومواصفات التصنيع',
    },
    sidebarTabs: {
      sheet: 'الورقة',
      annotations: 'الأبعاد',
      titleBlock: 'العنوان',
      export: 'PDF',
    },
    controls: {
      settingsBtn: 'إعدادات الرسم',
      units: 'وحدة القياس',
      paperFormat: 'حجم الورق والاتجاه',
      landscape: 'أفقي',
      portrait: 'عمودي',
      scale: 'المقياس الهندسي',
      autoScale: 'تلقائي',
      manualScale: 'يدوي 1:N',
      projectionStandard: 'معيار الإسقاط',
      thirdAngle: 'الزاوية الثالثة',
      firstAngle: 'الزاوية الأولى',
      showDimensions: 'إظهار خطوط الأبعاد',
      showHiddenLines: 'إظهار الحواف المخفية',
      isometricWireframe: 'وضع الإطار السلكي الأيزومتري',
      verifiedEnvelope: 'الأبعاد الخارجية المعتمدة',
      componentsCount: 'أجزاء منمذجة',
    },
    annotations: {
      description:
        'أضف أبعاداً يدوية أو ملاحظات إرشادية مباشرة على المسقط الأمامي أو الجانبي أو العلوي.',
      targetView: 'المسقط المستهدف',
      views: {
        front: 'أمامي',
        side: 'جانبي',
        top: 'علوي',
      },
      kind: 'نوع البُعد',
      kinds: {
        horizontal: 'أفقي',
        vertical: 'عمودي',
        aligned: 'محاذي',
        leader: 'سهم إرشادي',
      },
      customLabel: 'تسمية مخصصة (اختياري)',
      labelPlaceholder: 'اتركه فارغاً للقياس التلقائي...',
      pickPointsBtn: 'تحديد نقطتين على اللوحة',
      clickFirstPoint: 'انقر على النقطة الأولى...',
      clickSecondPoint: 'انقر على النقطة الثانية...',
      pickHint: 'انقر نقطتين داخل المسقط المحدد.',
      cancel: 'إلغاء',
      listTitle: 'الأبعاد اليدوية',
      empty: 'لم تتم إضافة أبعاد يدوية بعد.',
      remove: 'حذف البعد',
      autoMeasuredPlaceholder: 'بُعد مقاس تلقائياً',
      offset: 'الإزاحة',
    },
    titleBlock: {
      company: 'اسم الشركة / الاستوديو',
      product: 'اسم المنتج',
      drawingTitle: 'عنوان اللوحة',
      drawingNumber: 'رقم اللوحة',
      revision: 'الإصدار',
      date: 'التاريخ',
      drawnBy: 'أعده',
      generalNotes: 'ملاحظات اللوحة العامة',
    },
    export: {
      sectionsTitle: 'صفحات التصدير المشمولة',
      secMain: 'اللوحة الرئيسية للمساقط والأيزومتري',
      secComponents: 'لوحات تفاصيل الأجزاء',
      secExploded: 'التفكيك التجميعي وجدول الترقيم',
      secBom: 'قائمة المواد ووثائق التصنيع',
      vectorNote:
        'ينشئ ملف PDF متجهاً متعدد الصفحات مباشرة من الإسقاطات الهندسية دون لقطات شاشة.',
      resetSettings: 'إعادة ضبط إعدادات الرسم',
      exportPdfBtn: 'تصدير PDF متجه',
      exportPdfShort: 'PDF',
      exportingBtn: 'جارٍ إنشاء PDF...',
    },
    viewer: {
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      fitSheet: 'ملاءمة اللوحة',
    },
    components: {
      registryTitle: 'سجل الأجزاء الهندسي',
      thickness: 'سماكة الصفيحة',
      unspecified: 'غير محدد في النموذج',
      material: 'الخامة',
      finish: 'التشطيب',
      area: 'المساحة',
      bendsLabel: 'حالة الثني والطي',
    },
    componentCategories: {
      MAIN_STRUCTURAL_PANEL: 'دعامة هيكلية أمامية',
      FRONT_DECORATIVE_PANEL: 'لوح الواجهة المضلع',
      SIDE_PANEL: 'جناح جانبي / دعامة',
      COUNTERTOP: 'السطح العلوي',
      BASE_PANEL: 'القاعدة السفلية',
      SUPPORT_STRUCTURE: 'هيكل الدعم',
      DRAWER: 'وحدة الأدراج',
      SHELF: 'رف / منصة علوية',
      DECORATIVE_TRIM: 'إطار / واجهة عرض',
      LED_CHANNEL: 'قناة إضاءة LED',
      BRANDING_ELEMENT: 'شعار وهوية بصرية',
    },
    exploded: {
      spacingLabel: 'تباعد التفكيك',
      limitationNotice:
        'تعرض مسافات التفكيك إزاحات إجرائية. لم يتم نمذجة البراغي أو اللحامات أو سكك الأدراج الدقيقة.',
      hidePart: 'إخفاء الجزء في العرض المفكك',
      showPart: 'إظهار الجزء في العرض المفكك',
    },
    bom: {
      title: 'قائمة المواد (BOM) وجداول الخامات',
      subtitle: 'مشتقة مباشرة من الهندسة البارامترية وسجل الخامات ثلاثي الأبعاد.',
      groupAll: 'كل الأجزاء',
      groupCategory: 'حسب الفئة',
      groupMaterial: 'حسب الخامة',
      colId: 'رمز الجزء',
      colName: 'اسم الجزء',
      colCategory: 'الفئة',
      colQty: 'الكمية',
      colDims: 'عرض × ارتفاع × عمق',
      colThickness: 'السماكة',
      colMaterial: 'الخامة / التشطيب',
      colArea: 'المساحة',
      colNotes: 'ملاحظات',
      materialScheduleTitle: 'ملخص جدول الخامات',
      thicknessScheduleTitle: 'ملخص جدول السماكات',
      pcs: 'قطعة',
    },
    docs: {
      userNotesTitle: 'ملاحظات التصنيع المخصصة',
      userNotesHint:
        'أضف تعليمات الورشة أو التفاوتات الهندسية أو ملاحظات اعتماد التشطيب.',
      userNotesPlaceholder:
        'تفاوتات القطع بالليزر، تعليمات اللحام، فتحات الكابلات، أو متطلبات التوصيل...',
      verifiedTitle: 'بيانات النموذج المعتمدة',
      userDefinedTitle: 'بيانات التصنيع المدخلة من المستخدم',
      unavailableTitle: 'بيانات غير متوفرة في النموذج ثلاثي الأبعاد',
      ledTitle: 'مواصفات قناة إضاءة LED',
      ledPlacement: 'الموضع',
      ledStripWidth: 'عرض الشريط',
      ledEstLength: 'الطول التقديري',
      ledElectrical: 'المواصفات الكهربائية',
      ledDisabled: 'إضاءة LED معطلة في هذا التكوين.',
      brandingTitle: 'جدول الشعارات واللافتات',
      noBranding: 'لم يتم تكوين عناصر شعارات مخصصة.',
    },
  },
  publicView: {
    tabs: {
      models: 'النماذج',
      size: 'الأبعاد',
      scene: 'الغرفة',
      light: 'الإضاءة',
    },
    modelsTitle: 'تصفح النماذج',
    sizeTitle: 'تغيير مقاس الكاونتر',
    resetSize: 'إعادة المقاس',
    unitLabel: 'الوحدة',
    personTitle: 'إضافة شخص',
    showPerson: 'إظهار الشخص',
    personType: 'النوع',
    personMale: 'رجل',
    personFemale: 'امرأة',
    personSeated: 'جالس',
    personPosition: 'الموقع',
    posLeft: 'يسار',
    posFront: 'أمام',
    posRight: 'يمين',
    posBehind: 'خلف',
    personHeight: 'الطول',
    roomTitle: 'معاينة الغرفة',
    simpleStudio: 'استوديو بسيط',
    roomAll: 'كل الغرف',
    roomOffice: 'مكاتب',
    roomRetail: 'متاجر',
    studioMoodTitle: 'إضاءة الاستوديو',
    darkGallery: 'معرض داكن',
    warmShowroom: 'صالة دافئة',
    roomLightTitle: 'إضاءة الغرفة',
    roomBrightness: 'السطوع',
    counterLedTitle: 'إضاءة الكاونتر',
    counterLedToggle: 'شريط LED مدمج',
    ledBrightness: 'شدة إضاءة LED',
    orbitHint: 'اسحب للتدوير · مرّر للتكبير',
    resetView: 'إعادة المنظور',
    view3D: 'ثلاثي',
    viewFront: 'أمامي',
    viewSide: 'جانبي',
    showRuler: 'الأبعاد',
    openControls: 'تخصيص',
    closeControls: 'تم',
    showingModels: '{shown} نموذج',
    prevModel: 'النموذج السابق',
    nextModel: 'النموذج التالي',
    hidePanel: 'طي اللوحة',
    showPanel: 'فتح اللوحة',
    proportionGuide: 'معاينة التناسب',
    atelierTagline: 'أعمال معدنية معمارية',
    tourButton: 'الدليل',
    tour: {
      skip: 'تخطي',
      prev: 'السابق',
      next: 'التالي',
      finish: 'إنهاء',
      steps: [
        {
          title: 'تصنيفات الكاونترات',
          description:
            'تصفح بسهولة بين مكاتب الاستقبال وكاونترات المتاجر والمكاتب التنفيذية والطاولات الهندسية.',
        },
        {
          title: 'منصة العرض ثلاثية الأبعاد',
          description:
            'اسحب للتدوير حول الكاونتر ومرّر للتكبير، وشاهد اسم التصميم والأبعاد الدقيقة مباشرة هنا.',
        },
        {
          title: 'تصفح جميع النماذج الـ 20',
          description:
            'ابحث وقارن بين جميع التصاميم المعدنية المضلعة، وانقر على أي بطاقة لعرضها فوراً.',
        },
        {
          title: 'تغيير مقاس الكاونتر',
          description:
            'عدّل العرض والارتفاع والعمق بالسنتيمتر أو المليمتر أو المتر مع معاينة مباشرة للتناسب.',
        },
        {
          title: 'إضافة شخص وغرفة',
          description:
            'أضف مجسماً بشرياً واقفاً أو جالساً لمقارنة الحجم الحقيقي، أو ضع الكاونتر داخل 20 غرفة واقعية.',
        },
        {
          title: 'الإضاءة وشريط LED',
          description:
            'بدّل بين إضاءة المعرض الداكن أو الدافئ واضبط السطوع ولون وشدة إضاءة LED المدمجة.',
        },
        {
          title: 'الكاميرا والتنقل السريع',
          description:
            'تنقل بين النماذج بالسابق والتالي، أو اعرض الواجهة الأمامية والجانبية وأظهر خطوط الأبعاد.',
        },
        {
          title: 'طلب عرض سعر مخصص',
          description:
            'عندما يصبح تصميمك جاهزاً، أرسل النموذج والأبعاد المختارة للحصول على عرض سعر مخصص.',
        },
      ],
    },
  },
};

export const TRANSLATIONS: Record<AppLanguage, TranslationSchema> = {
  en: EN,
  fa: FA,
  ar: AR,
};
