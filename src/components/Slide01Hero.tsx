import { ArrowDown } from 'lucide-react';
import { SceneViewport } from './SceneViewport';
import { createHeroScene } from '../scenes/HeroScene';
import { AnimatedHeading } from './AnimatedHeading';

interface Slide01HeroProps {
  onExplore: () => void;
}

export function Slide01Hero({ onExplore }: Slide01HeroProps) {
  return (
    <section
      id="slide-hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[#DFF4FF] pt-24 pb-10 text-slate-900"
    >
      {/* Bright Pixar-Inspired 3D Campus Backdrop */}
      <div className="absolute inset-0 z-0">
        <SceneViewport
          sceneFactory={createHeroScene}
          fallbackBg="#DFF4FF"
          ariaLabel="Vanta School Colorful 3D International Campus Hero"
        />
      </div>

      {/* Luminous Soft Top Scrim to Frame Typography While Keeping Full Campus Visible */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-80 bg-gradient-to-b from-[#F4FAFF]/90 via-[#F4FAFF]/55 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-[#E8F6FF]/80 to-transparent"
        aria-hidden="true"
      />

      {/* Top Hero Typography */}
      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 pt-4 text-center">
        <div className="gsap-fade-up text-xs font-semibold tracking-widest text-sky-700 font-mono-tabular">
          01 · SUNNY CAMPUS TOUR · K–12 INTERNATIONAL SCHOOL
        </div>

        <div className="animate-float-gentle mt-2">
          <AnimatedHeading
            as="h1"
            text="VANTA SCHOOL"
            className="font-hero vanta-hero-depth text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl text-balance"
            letterClassName="vanta-hero-gradient"
          />
        </div>

        <p className="gsap-fade-up mt-3 max-w-2xl font-display text-lg font-bold text-slate-800 sm:text-2xl text-balance">
          Where Little Dreams Become Big Achievements.
        </p>
      </div>

      {/* Bottom Explore Campus Scroll Indicator */}
      <div className="relative z-20 flex flex-col items-center px-6">
        <button
          type="button"
          onClick={onExplore}
          className="gsap-fade-up group inline-flex items-center gap-2.5 rounded-2xl border-2 border-white bg-gradient-to-r from-sky-500 via-violet-500 to-pink-500 px-7 py-3.5 text-xs font-bold tracking-wider text-white shadow-[0_12px_30px_rgba(14,165,233,0.35)] hover:scale-[1.03] active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
        >
          EXPLORE CAMPUS
          <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  );
}
