import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { buildBrandingSurfaces } from '@/src/lib/branding/surfaceResolver';
import {
  generateCountertop,
  generateFrontPanels,
  generateSidePanels,
} from '@/src/lib/geometry/polygonGenerator';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { BrandingSurfaceId } from '@/src/types/branding';
import { SelectedPart } from '@/src/types/configurator';
import { BaseStructure } from './BaseStructure';
import { BrandingLayer } from './BrandingLayer';
import { Countertop } from './Countertop';
import { FrontPanels } from './FrontPanels';
import { LEDLighting } from './LEDLighting';
import { SidePanels } from './SidePanels';

interface FurnitureGeneratorProps {
  isSoftwareGl: boolean;
}

export function FurnitureGenerator({ isSoftwareGl }: FurnitureGeneratorProps) {
  const rootRef = useRef<THREE.Group | null>(null);

  const config = useConfiguratorStore((s) => s.config);
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const hoveredPart = useConfiguratorStore((s) => s.hoveredPart);
  const explodedView = useConfiguratorStore((s) => s.explodedView);
  const presetTransitionKey = useConfiguratorStore((s) => s.presetTransitionKey);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const setHoveredPart = useConfiguratorStore((s) => s.setHoveredPart);

  const brandingSurfacePickMode = useConfiguratorStore((s) => s.brandingSurfacePickMode);
  const selectedBrandingId = useConfiguratorStore((s) => s.selectedBrandingId);
  const setBrandingSurfacePickMode = useConfiguratorStore((s) => s.setBrandingSurfacePickMode);
  const setActiveBrandingSurfaceId = useConfiguratorStore((s) => s.setActiveBrandingSurfaceId);
  const updateBrandingElement = useConfiguratorStore((s) => s.updateBrandingElement);

  // Procedural geometry generation memoized cleanly
  const frontPanels = useMemo(() => generateFrontPanels(config), [config]);
  const countertop = useMemo(() => generateCountertop(config), [config]);
  const sidePanels = useMemo(() => generateSidePanels(config), [config]);

  const brandingSurfaces = useMemo(
    () => buildBrandingSurfaces(config, frontPanels, countertop, sidePanels, explodedView),
    [config, frontPanels, countertop, sidePanels, explodedView]
  );

  const handlePartSelect = (partId: Exclude<SelectedPart, null>) => {
    if (brandingSurfacePickMode) {
      if (brandingSurfaces.has(partId as BrandingSurfaceId)) {
        const pickedSurface = partId as BrandingSurfaceId;
        setActiveBrandingSurfaceId(pickedSurface);
        if (selectedBrandingId) {
          const current = (config.branding ?? []).find((b) => b.id === selectedBrandingId);
          updateBrandingElement(selectedBrandingId, {
            surfaceId: pickedSurface,
            position: {
              xCm: 0,
              yCm: 0,
              offsetMm: current?.position.offsetMm ?? 0,
            },
          });
        }
        setBrandingSurfacePickMode(false);
        document.body.style.cursor = 'auto';
      }
      return;
    }
    setSelectedPart(partId);
  };

  // Subtle architectural GSAP settle animation on preset switch or mount
  useEffect(() => {
    const group = rootRef.current;
    if (!group) return;
    gsap.killTweensOf(group.scale);
    gsap.killTweensOf(group.position);

    group.scale.set(0.96, 0.94, 0.96);
    group.position.y = 0.03;

    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.45,
      ease: 'power3.out',
    });
    gsap.to(group.position, {
      y: 0,
      duration: 0.45,
      ease: 'power3.out',
    });
  }, [presetTransitionKey]);

  return (
    <group ref={rootRef} name="procedural-furniture-root">
      <BaseStructure
        config={config}
        selectedPart={selectedPart}
        hoveredPart={hoveredPart}
        isPickMode={brandingSurfacePickMode}
        explodedView={explodedView}
        onSelect={handlePartSelect}
        onHover={(id) => setHoveredPart(id)}
      />

      <FrontPanels
        panels={frontPanels}
        selectedPart={selectedPart}
        hoveredPart={hoveredPart}
        isPickMode={brandingSurfacePickMode}
        explodedView={explodedView}
        edgeChamferPolish={config.finishing.edgeChamferPolish}
        onSelect={handlePartSelect}
        onHover={(id) => setHoveredPart(id)}
      />

      <SidePanels
        sidePanels={sidePanels}
        materialSpec={config.materials.sidePanels}
        selectedPart={selectedPart}
        hoveredPart={hoveredPart}
        isPickMode={brandingSurfacePickMode}
        explodedView={explodedView}
        onSelect={handlePartSelect}
        onHover={(id) => setHoveredPart(id)}
      />

      <Countertop
        generated={countertop}
        config={config}
        selectedPart={selectedPart}
        hoveredPart={hoveredPart}
        isPickMode={brandingSurfacePickMode}
        explodedView={explodedView}
        onSelect={handlePartSelect}
        onHover={(id) => setHoveredPart(id)}
      />

      <LEDLighting
        config={config}
        panels={frontPanels}
        isSoftwareGl={isSoftwareGl}
      />

      <BrandingLayer
        config={config}
        surfaces={brandingSurfaces}
        rootRef={rootRef}
        isSoftwareGl={isSoftwareGl}
      />
    </group>
  );
}
