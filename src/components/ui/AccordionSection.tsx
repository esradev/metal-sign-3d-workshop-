import { ReactNode, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronDown } from 'lucide-react';

interface AccordionSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  summary?: string;
  children: ReactNode;
}

export function AccordionSection({
  title,
  isOpen,
  onToggle,
  summary,
  children,
}: AccordionSectionProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      el.style.height = isOpen ? 'auto' : '0px';
      el.style.opacity = isOpen ? '1' : '0';
      el.style.display = isOpen ? 'block' : 'none';
      return;
    }

    gsap.killTweensOf(el);

    if (isOpen) {
      el.style.display = 'block';
      const targetHeight = el.scrollHeight;
      gsap.fromTo(
        el,
        { height: 0, opacity: 0 },
        {
          height: targetHeight,
          opacity: 1,
          duration: 0.24,
          ease: 'power2.out',
          onComplete: () => {
            el.style.height = 'auto';
          },
        }
      );
    } else {
      const currentHeight = el.scrollHeight;
      gsap.fromTo(
        el,
        { height: currentHeight, opacity: 1 },
        {
          height: 0,
          opacity: 0,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            el.style.display = 'none';
          },
        }
      );
    }
  }, [isOpen]);

  return (
    <div className="border-b border-[var(--border-default)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-start hover:bg-[var(--bg-card-hover)] transition-colors"
      >
        <span className="font-display text-[13px] font-semibold tracking-wide text-[var(--text-primary)] truncate">
          {title}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {summary && !isOpen && (
            <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
              {summary}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[var(--text-secondary)] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[var(--accent)]' : ''
            }`}
          />
        </div>
      </button>

      <div ref={contentRef} className="overflow-hidden">
        <div className="px-4 pb-4 pt-1 space-y-3.5">{children}</div>
      </div>
    </div>
  );
}
