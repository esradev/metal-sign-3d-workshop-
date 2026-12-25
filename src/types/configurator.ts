import { EnvironmentConfig } from './environment';
import { FurnitureComponentId, FurnitureConfig } from './furniture';
import { TechnicalDrawingSettings } from './technicalDrawing';

export type WorkspaceMode = '3d-studio' | 'technical-drawings';
export type AppMode = 'public' | 'admin';

export type AppLanguage = 'en' | 'fa' | 'ar';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type DimensionUnit = 'cm' | 'mm' | 'm';
export type CameraPreset =
  | 'perspective'
  | 'front'
  | 'side'
  | 'top'
  | 'detail'
  | 'three-quarter'
  | 'room-overview';
export type ProjectionMode = 'perspective' | 'orthographic';
export type StudioTheme = 'dark-gallery' | 'warm-showroom';

export type MobileNavTab =
  | 'none'
  | 'design'
  | 'environment'
  | 'branding'
  | 'materials'
  | 'lighting'
  | 'scale'
  | 'more';

export type MobileDesignSubTab =
  | 'presets'
  | 'dimensions'
  | 'geometry'
  | 'panels'
  | 'sides'
  | 'countertop'
  | 'finishing';

export type SidebarSectionId =
  | 'presets'
  | 'environment'
  | 'branding'
  | 'scale-environment'
  | 'dimensions'
  | 'geometry'
  | 'front-panels'
  | 'side-panels'
  | 'countertop'
  | 'materials'
  | 'lighting'
  | 'accessories'
  | 'finishing';

export type HumanModelId =
  | 'standing-male'
  | 'standing-female'
  | 'seated-adult'
  | 'standing-silhouette'
  | 'seated-silhouette';

export type HumanPose = 'standing' | 'seated';

export type HumanPositionPreset =
  | 'front-left'
  | 'front-center'
  | 'front-right'
  | 'left-side'
  | 'right-side'
  | 'behind';

export type ChairTypeId =
  | 'modern-office-chair'
  | 'minimalist-visitor-chair'
  | 'executive-office-chair'
  | 'bar-stool'
  | 'dining-chair'
  | 'modern-counter-stool';

export type CameraFramingMode = 'furniture' | 'scene';

export interface ScaleOffset2D {
  x: number;
  z: number;
}

export interface SavedDesign {
  id: string;
  name: string;
  updatedAt: string;
  category: FurnitureConfig['category'];
  config: FurnitureConfig;
  environment?: EnvironmentConfig;
  technicalDrawing?: TechnicalDrawingSettings;
}

export interface QuoteCustomerInfo {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
}

export interface QuoteSubmissionPayload {
  submittedAt: string;
  referenceCode: string;
  customer: QuoteCustomerInfo;
  config: FurnitureConfig;
  previewDataUrl: string | null;
}

export type SelectedPart = FurnitureComponentId | null;
