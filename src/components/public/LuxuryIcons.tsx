import { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function baseProps(props: IconProps, strokeWidth = 1.35): IconProps {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };
}

/** Faceted folded-metal monolith emblem for Metal Sign */
export function BrandFacetMark(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.45)}>
      <path d="M3 17.5L8.5 5.5L13 13.5L17.5 6.5L21 17.5Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M8.5 5.5L9.5 17.5" />
      <path d="M13 13.5L13 17.5" />
      <path d="M17.5 6.5L16.5 17.5" />
      <path d="M2.5 19.5H21.5" strokeOpacity="0.5" />
    </svg>
  );
}

/** Collection / Catalog plinth grid */
export function AtelierCatalogIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3" y="4" width="8" height="6.5" rx="0.8" />
      <path d="M3 7.5H11" strokeOpacity="0.45" />
      <rect x="13" y="4" width="8" height="10" rx="0.8" />
      <path d="M13 10.5H21" strokeOpacity="0.45" />
      <rect x="3" y="12.5" width="8" height="7.5" rx="0.8" />
      <path d="M13 16.5H21V20H13V16.5Z" />
    </svg>
  );
}

/** Architectural dimensioning brackets (Resize) */
export function DimensionFrameIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="6" y="7" width="12" height="10" rx="0.6" />
      <path d="M6 10.5L18 10.5" strokeOpacity="0.4" />
      <path d="M6 4H18M6 2.5V5.5M18 2.5V5.5" />
      <path d="M3 7V17M1.5 7H4.5M1.5 17H4.5" />
      <path d="M9.5 17L11 20M14.5 17L13 20" strokeOpacity="0.55" />
    </svg>
  );
}

/** Isometric open architectural room alcove */
export function SpatialRoomIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3.5 7.5L12 3.5L20.5 7.5V16.5L12 20.5L3.5 16.5V7.5Z" />
      <path d="M12 3.5V12.5" strokeOpacity="0.45" />
      <path d="M3.5 16.5L12 12.5L20.5 16.5" strokeOpacity="0.7" />
      <path d="M9 17.2L12 15.8L15 17.2L12 18.6L9 17.2Z" fill="currentColor" fillOpacity="0.2" stroke="none" />
    </svg>
  );
}

/** Minimalist architectural linear pendant luminaire */
export function LuminaireIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M7 3V6.5M17 3V6.5" strokeOpacity="0.55" />
      <path d="M4 6.5H20L18.5 9.5H5.5L4 6.5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M7.5 13L6.2 17" strokeOpacity="0.7" />
      <path d="M12 13V18.5" strokeOpacity="0.9" />
      <path d="M16.5 13L17.8 17" strokeOpacity="0.7" />
      <path d="M9 20.5H15" strokeOpacity="0.4" />
    </svg>
  );
}

/** Refined standing male scale silhouette */
export function MaleScaleGlyph(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.3)}>
      <circle cx="12" cy="4.8" r="1.9" fill="currentColor" fillOpacity="0.14" />
      <path d="M9 9.2C9 8.4 9.7 7.8 10.6 7.8H13.4C14.3 7.8 15 8.4 15 9.2V14H13.7V20.5M10.3 20.5V14H9V9.2Z" />
      <path d="M12 14V18.2" strokeOpacity="0.4" />
    </svg>
  );
}

/** Refined standing female scale silhouette */
export function FemaleScaleGlyph(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.3)}>
      <circle cx="12" cy="4.8" r="1.9" fill="currentColor" fillOpacity="0.14" />
      <path d="M10.2 7.8H13.8L15.6 15.8H8.4L10.2 7.8Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M10.8 15.8V20.5M13.2 15.8V20.5" />
    </svg>
  );
}

/** Refined seated figure silhouette */
export function SeatedScaleGlyph(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.3)}>
      <circle cx="9.2" cy="5.3" r="1.8" fill="currentColor" fillOpacity="0.14" />
      <path d="M8.5 8.5V13.8H14.2L15.5 20" />
      <path d="M6.2 10.8V16.8H12.2" strokeOpacity="0.45" />
      <path d="M6.2 16.8L5.2 20" strokeOpacity="0.45" />
    </svg>
  );
}

/** Precision isometric cube (3D View) */
export function CubeOrbitIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M12 3.2L19.8 7.7V16.3L12 20.8L4.2 16.3V7.7L12 3.2Z" />
      <path d="M4.2 7.7L12 12.2L19.8 7.7" strokeOpacity="0.6" />
      <path d="M12 12.2V20.8" strokeOpacity="0.6" />
    </svg>
  );
}

/** Front elevation drafting glyph */
export function ElevationFrontIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <rect x="3.5" y="6.5" width="17" height="11" rx="0.6" />
      <path d="M3.5 9.8H20.5" strokeOpacity="0.6" />
      <path d="M7.5 9.8L10 17.5L13 9.8L16.5 17.5" strokeOpacity="0.5" />
    </svg>
  );
}

/** Side profile section drafting glyph */
export function ElevationSideIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M6 6.5H17.5V9.5H15V17.5H7.5V9.5H6V6.5Z" />
      <path d="M15 9.5L17.5 17.5" strokeOpacity="0.45" />
      <path d="M3.5 19.5H20.5" strokeOpacity="0.35" />
    </svg>
  );
}

/** Architectural scale caliper / ruler */
export function CaliperIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M3 12H21" />
      <path d="M3 8.5V15.5M21 8.5V15.5" />
      <path d="M8 10V14M12 9.2V14.8M16 10V14" strokeOpacity="0.55" />
    </svg>
  );
}

/** Slender reset orbit arc */
export function ResetOrbitIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M4.5 12A7.5 7.5 0 1 1 7.2 17.8" />
      <path d="M4.5 7.5V12H9" />
    </svg>
  );
}

/** Studio / Admin drafting key-plan icon */
export function StudioModeIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M4 7H14M18 7H20" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 12H7M11 12H20" />
      <circle cx="9" cy="12" r="2" />
      <path d="M4 17H13M17 17H20" />
      <circle cx="15" cy="17" r="2" />
    </svg>
  );
}

/** Elongated luxury editorial arrow (mirrors automatically in RTL) */
export function InquiryArrowIcon(props: IconProps) {
  const { className = '', ...rest } = props;
  return (
    <svg {...baseProps({ ...rest, className: `rtl:-scale-x-100 ${className}` }, 1.4)}>
      <path d="M3 12H20" />
      <path d="M15.5 7.5L20 12L15.5 16.5" />
    </svg>
  );
}

/** Refined sun glyph (Light theme) */
export function SunOutlineIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7.1 7.1M16.9 16.9L18.5 18.5M18.5 5.5L16.9 7.1M7.1 16.9L5.5 18.5" />
    </svg>
  );
}

/** Refined crescent glyph (Dark theme) */
export function MoonOutlineIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <path d="M19.2 14.5A7.6 7.6 0 0 1 9.5 4.8a7.8 7.8 0 1 0 9.7 9.7Z" />
    </svg>
  );
}

/** Refined display frame glyph (System theme) */
export function DisplayOutlineIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <rect x="3" y="4.5" width="18" height="12" rx="1.2" />
      <path d="M8.5 20H15.5M12 16.5V20" />
    </svg>
  );
}

/** Delicate panel collapse chevron (mirrors in RTL) */
export function DockChevronIcon(props: IconProps) {
  const { className = '', ...rest } = props;
  return (
    <svg {...baseProps({ ...rest, className: `rtl:-scale-x-100 ${className}` }, 1.4)}>
      <path d="M10 6L16 12L10 18" />
    </svg>
  );
}

/** Slender single-step chevron (mirrors in RTL) */
export function StepChevronIcon({
  direction,
  className = '',
  ...rest
}: IconProps & { direction: 'prev' | 'next' }) {
  return (
    <svg
      {...baseProps(
        { ...rest, className: `rtl:-scale-x-100 ${className}` },
        1.4
      )}
    >
      {direction === 'prev' ? (
        <path d="M14.5 6.5L9 12L14.5 17.5" />
      ) : (
        <path d="M9.5 6.5L15 12L9.5 17.5" />
      )}
    </svg>
  );
}

/** Refined compass / guided walkthrough emblem */
export function TourGuideIcon(props: IconProps) {
  return (
    <svg {...baseProps(props, 1.35)}>
      <circle cx="12" cy="12" r="8.5" />
      <polygon
        points="15.2,8.8 13.4,13.4 8.8,15.2 10.6,10.6"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
