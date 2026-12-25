import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { StepChevronIcon } from './LuxuryIcons';
import { PublicTabId } from './PublicControlsPanel';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TourStepConfig {
  selector: string;
  fallbackSelector?: string;
  tab?: PublicTabId;
  openPanel?: boolean;
  preferredSide?: 'bottom' | 'top' | 'left' | 'right';
}

const TOUR_STEPS: TourStepConfig[] = [
  {
    selector: '[data-tour="categories"]',
    fallbackSelector: '[data-tour="tab-models"]',
    preferredSide: 'bottom',
  },
  {
    selector: '[data-tour="stage-title"]',
    preferredSide: 'bottom',
  },
  {
    selector: '[data-tour="tab-models"]',
    tab: 'models',
    openPanel: true,
    preferredSide: 'left',
  },
  {
    selector: '[data-tour="tab-size"]',
    tab: 'size',
    openPanel: true,
    preferredSide: 'left',
  },
  {
    selector: '[data-tour="tab-scene"]',
    tab: 'scene',
    openPanel: true,
    preferredSide: 'left',
  },
  {
    selector: '[data-tour="tab-light"]',
    tab: 'light',
    openPanel: true,
    preferredSide: 'left',
  },
  {
    selector: '[data-tour="camera-bar"]',
    preferredSide: 'top',
  },
  {
    selector: '[data-tour="quote-cta"]',
    preferredSide: 'bottom',
  },
];

function findVisibleElement(selector: string): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(selector);
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return el;
    }
  }
  return null;
}

interface PublicTourGuideProps {
  open: boolean;
  onClose: () => void;
  onFocusTab: (tab: PublicTabId, openPanel: boolean) => void;
}

export function PublicTourGuide({
  open,
  onClose,
  onFocusTab,
}: PublicTourGuideProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [cardSize, setCardSize] = useState<{ w: number; h: number }>({
    w: 320,
    h: 210,
  });
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { t, isRtl } = useTranslation();

  const stepsCopy = t.publicView.tour.steps;
  const totalSteps = Math.min(TOUR_STEPS.length, stepsCopy.length);
  const activeStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const activeCopy = stepsCopy[stepIndex] ?? stepsCopy[0];

  // Reset step when opened
  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  // Switch active tab when the step targets a specific control tab
  useEffect(() => {
    if (!open || !activeStep.tab) return;
    onFocusTab(activeStep.tab, Boolean(activeStep.openPanel));
  }, [open, activeStep, onFocusTab]);

  const measureTarget = useCallback(() => {
    if (!open) return;
    const el =
      findVisibleElement(activeStep.selector) ||
      (activeStep.fallbackSelector
        ? findVisibleElement(activeStep.fallbackSelector)
        : null);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: Math.min(window.innerHeight - 8, r.height + pad * 2),
    });
  }, [open, activeStep]);

  useLayoutEffect(() => {
    if (!open) return;
    measureTarget();
    const raf = requestAnimationFrame(measureTarget);
    const timer = window.setTimeout(measureTarget, 120);
    const onResize = () => measureTarget();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [open, stepIndex, measureTarget]);

  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.w - r.width) > 2 || Math.abs(prev.h - r.height) > 2
          ? { w: r.width, h: r.height }
          : prev
      );
    }
  }, [open, stepIndex, activeCopy]);

  const goNext = useCallback(() => {
    if (stepIndex >= totalSteps - 1) {
      onClose();
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [stepIndex, totalSteps, onClose]);

  const goPrev = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard navigation (Escape, Enter, Left/Right respecting RTL)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isRtl) goPrev();
        else goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isRtl) goNext();
        else goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isRtl, goNext, goPrev, onClose]);

  if (!open) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const isCompact = vw < 1024;
  const margin = 12;
  const gap = 14;
  const cardW = Math.min(332, vw - margin * 2);
  const cardH = cardSize.h;

  // Compute smart card placement that never clips off-screen
  let cardTop = Math.round((vh - cardH) / 2);
  let cardLeft = Math.round((vw - cardW) / 2);

  if (targetRect) {
    const spaceBelow = vh - (targetRect.top + targetRect.height) - margin;
    const spaceAbove = targetRect.top - margin;
    const spaceRight = vw - (targetRect.left + targetRect.width) - margin;
    const spaceLeft = targetRect.left - margin;

    const sideHint =
      activeStep.preferredSide === 'left'
        ? isRtl
          ? 'right'
          : 'left'
        : activeStep.preferredSide ?? 'bottom';

    const fitsBelow = spaceBelow >= cardH + gap;
    const fitsAbove = spaceAbove >= cardH + gap;
    const fitsLeft = !isCompact && spaceLeft >= cardW + gap;
    const fitsRight = !isCompact && spaceRight >= cardW + gap;

    if (sideHint === 'left' && fitsLeft) {
      cardLeft = targetRect.left - cardW - gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardH / 2;
    } else if (sideHint === 'right' && fitsRight) {
      cardLeft = targetRect.left + targetRect.width + gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardH / 2;
    } else if (sideHint === 'top' && fitsAbove) {
      cardTop = targetRect.top - cardH - gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardW / 2;
    } else if (sideHint === 'bottom' && fitsBelow) {
      cardTop = targetRect.top + targetRect.height + gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardW / 2;
    } else if (fitsBelow) {
      cardTop = targetRect.top + targetRect.height + gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardW / 2;
    } else if (fitsAbove) {
      cardTop = targetRect.top - cardH - gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardW / 2;
    } else if (fitsLeft) {
      cardLeft = targetRect.left - cardW - gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardH / 2;
    } else if (fitsRight) {
      cardLeft = targetRect.left + targetRect.width + gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardH / 2;
    }
  }

  // Clamp cleanly inside viewport
  cardLeft = Math.max(margin, Math.min(vw - cardW - margin, Math.round(cardLeft)));
  cardTop = Math.max(margin, Math.min(vh - cardH - margin, Math.round(cardTop)));

  const progressPct = ((stepIndex + 1) / totalSteps) * 100;
  const isLast = stepIndex >= totalSteps - 1;
  const numStr = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-label={activeCopy.title}
    >
      {/* Full-viewport SVG Spotlight Mask (clicking backdrop skips tour) */}
      <svg
        className="w-full h-full block cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      >
        <defs>
          <mask id="metal-sign-tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="14"
                ry="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(8, 10, 12, 0.58)"
          mask="url(#metal-sign-tour-mask)"
        />
      </svg>

      {/* Crisp Accent Spotlight Frame around Active Element */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[14px] border border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-soft),0_0_24px_rgba(217,166,108,0.22)] transition-all duration-200"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Luxury Frosted Glass Step Card */}
      <div
        ref={cardRef}
        dir={isRtl ? 'rtl' : 'ltr'}
        className="fixed bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-2xl shadow-2xl p-4 sm:p-5 transition-all duration-200"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardW,
        }}
      >
        {/* Top Row: Step Counter + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-mono-tabular dir-ltr text-[var(--accent)]">
            <span>{numStr(stepIndex + 1)}</span>
            <span className="w-5 h-px bg-[var(--accent)]/60" aria-hidden="true" />
            <span className="text-[var(--text-secondary)]">{numStr(totalSteps)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.publicView.tour.skip}
            className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Title & Explanation */}
        <h3 className="mt-2.5 font-luxury text-[1.35rem] font-semibold leading-snug text-[var(--text-primary)]">
          {activeCopy.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {activeCopy.description}
        </p>

        {/* Minimal Hairline Progress Bar */}
        <div className="mt-4 h-[2px] w-full bg-[var(--border-glass)] overflow-hidden rounded-full">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Actions */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            {t.publicView.tour.skip}
          </button>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex items-center gap-1 h-8 px-3 text-xs font-medium rounded-full border border-[var(--border-glass)] bg-[var(--bg-card)]/70 text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap"
              >
                <StepChevronIcon direction="prev" className="w-3.5 h-3.5" />
                <span>{t.publicView.tour.prev}</span>
              </button>
            )}
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1 h-8 px-4 text-xs font-semibold rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
            >
              <span>{isLast ? t.publicView.tour.finish : t.publicView.tour.next}</span>
              {!isLast && <StepChevronIcon direction="next" className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
