import { SLIDE_SECTIONS } from '../data/schoolData';

interface SlideNavDotsProps {
  activeSlideIndex: number;
  onNavigate: (sectionId: string) => void;
}

export function SlideNavDots({ activeSlideIndex, onNavigate }: SlideNavDotsProps) {
  const isGoldenSlide = activeSlideIndex === 6;

  return (
    <aside
      aria-label="Slide navigation"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
    >
      {SLIDE_SECTIONS.map((slide, idx) => {
        const active = idx === activeSlideIndex;
        return (
          <button
            key={slide.id}
            type="button"
            onClick={() => onNavigate(slide.id)}
            aria-label={`Jump to Slide ${slide.index}: ${slide.label}`}
            className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            <span
              className={`text-[11px] font-semibold transition-opacity duration-200 whitespace-nowrap ${
                active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              } ${isGoldenSlide ? 'text-white drop-shadow-xs' : 'text-slate-800'}`}
            >
              <span className="font-mono-tabular mr-1 opacity-75">{slide.index}</span>
              {slide.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-200 ${
                active
                  ? 'h-3 w-3 bg-gradient-to-br from-sky-500 to-pink-500 ring-4 ring-sky-400/25'
                  : isGoldenSlide
                    ? 'h-2 w-2 bg-white/60 group-hover:bg-white'
                    : 'h-2 w-2 bg-slate-400/70 group-hover:bg-sky-600'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
