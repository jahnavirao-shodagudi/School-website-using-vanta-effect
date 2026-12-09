import { SceneViewport } from './SceneViewport';
import { createBusScene } from '../scenes/BusScene';
import { AnimatedHeading } from './AnimatedHeading';

export function Slide02BusArrival() {
  return (
    <section
      id="slide-arrival"
      className="relative flex min-h-screen w-full items-center bg-[#F4FAFF] px-6 py-24 text-slate-900 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        {/* LEFT DIV: Text */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="gsap-fade-up text-xs font-semibold text-amber-600 font-mono-tabular">
            02 · Morning Campus Transit
          </div>
          <AnimatedHeading
            as="h2"
            text="A WARM WELCOME"
            className="mt-2.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl text-balance"
          />
          <p className="gsap-fade-up mt-4 text-base leading-relaxed text-slate-600">
            Every school day begins with excitement, smiles and new possibilities. Welcome to a place where every arrival starts a wonderful journey.
          </p>

          <div className="gsap-fade-up mt-6 grid grid-cols-2 gap-6 border-y border-sky-200/80 py-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Electric Bus Fleet</div>
              <div className="mt-1 text-xl font-extrabold text-amber-600 font-mono-tabular">
                18 Routes
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Safe Crosswalk Care</div>
              <div className="mt-1 text-xl font-extrabold text-sky-600 font-mono-tabular">
                99.2% On-Time
              </div>
            </div>
          </div>

          <ul className="gsap-fade-up mt-6 space-y-2.5 text-sm font-medium text-slate-700">
            <li>01. Bright yellow buses gliding along flower-lined boulevards</li>
            <li>02. Animated stop-sign arm &amp; supervised zebra crosswalk</li>
            <li>03. Sunny drop-off shelter with welcoming friends</li>
          </ul>
        </div>

        {/* RIGHT DIV: Rounded 3D Showcase Frame */}
        <div className="gsap-media flex items-center lg:col-span-7">
          <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border-4 border-white bg-[#DCEEFF] shadow-[0_24px_60px_-15px_rgba(14,165,233,0.25)] lg:h-[calc(100vh-9rem)]">
            <SceneViewport
              sceneFactory={createBusScene}
              fallbackBg="#DCEEFF"
              ariaLabel="3D Animated School Bus Arrival Scene"
            />
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-white/94 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
              Live Arrival Sequence · Boulevards &amp; Drop-Off Bay
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
