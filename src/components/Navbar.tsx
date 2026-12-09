import { SLIDE_SECTIONS } from '../data/schoolData';

interface NavbarProps {
  activeSlideIndex: number;
  scrollProgress: number;
  onNavigate: (sectionId: string) => void;
  onOpenDocs: () => void;
}

const NAV_LINKS = [
  { id: 'slide-hero', label: 'Home' },
  { id: 'slide-arrival', label: 'Arrival' },
  { id: 'slide-facilities', label: 'Campus' },
  { id: 'slide-final', label: 'Admissions' },
];

export function Navbar({ activeSlideIndex, scrollProgress, onNavigate, onOpenDocs }: NavbarProps) {
  const activeId = SLIDE_SECTIONS[activeSlideIndex]?.id ?? 'slide-hero';

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-sky-100 bg-white/94 text-slate-900 shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
        <button
          type="button"
          onClick={() => onNavigate('slide-hero')}
          className="font-hero text-lg font-bold tracking-tight whitespace-nowrap shrink-0 vanta-hero-gradient hover:opacity-85 transition-opacity"
        >
          VANTA SCHOOL
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {NAV_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'font-semibold text-sky-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenDocs}
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-sky-600 transition-colors"
          >
            Docs
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('slide-final')}
            className="rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-sky-400 hover:to-violet-400 transition-all whitespace-nowrap shrink-0"
          >
            Apply Now
          </button>
        </div>
      </div>

      {/* Colorful Scroll Progress Bar */}
      <div className="h-[3px] w-full bg-sky-50">
        <div
          className="h-full bg-gradient-to-r from-sky-500 via-violet-500 to-amber-400 transition-[width] duration-75"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>
    </header>
  );
}
