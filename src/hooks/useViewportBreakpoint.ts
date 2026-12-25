import { useEffect, useState } from 'react';

export type LayoutMode = 'mobile' | 'tablet' | 'desktop';

export interface ViewportBreakpointState {
  width: number;
  height: number;
  layoutMode: LayoutMode;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouchDevice: boolean;
  isPortrait: boolean;
}

function readViewportState(): ViewportBreakpointState {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      layoutMode: 'desktop',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isTouchDevice: false,
      isPortrait: false,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const layoutMode: LayoutMode =
    width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isTouchDevice =
    coarsePointer || 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  return {
    width,
    height,
    layoutMode,
    isMobile: layoutMode === 'mobile',
    isTablet: layoutMode === 'tablet',
    isDesktop: layoutMode === 'desktop',
    isTouchDevice,
    isPortrait: height > width,
  };
}

export function useViewportBreakpoint(): ViewportBreakpointState {
  const [state, setState] = useState<ViewportBreakpointState>(() =>
    readViewportState()
  );

  useEffect(() => {
    const update = () => setState(readViewportState());
    update();
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return state;
}
