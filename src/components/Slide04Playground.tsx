import { SceneViewport } from './SceneViewport';
import { createPlaygroundScene } from '../scenes/PlaygroundScene';
import { AnimatedHeading } from './AnimatedHeading';

export function Slide04Playground() {
  return (
    <section
      id="slide-playground"
      className="relative flex min-h-screen w-full items-center bg-[#F0FDF4] px-6 py-24 text-slate-900 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        {/* LEFT DIV: Text */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="gsap-fade-up text-xs font-semibold text-emerald-600 font-mono-tabular">
            04 · Campus Grounds
          </div>
          <AnimatedHeading
            as="h2"
            text="LET THE FUN BEGIN"
            className="mt-2.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl text-balance"
          />
          <p className="gsap-fade-up mt-4 text-base leading-relaxed text-slate-600">
            Learning doesn&apos;t stop at the classroom door. Every game, every smile and every friendship makes childhood unforgettable.
          </p>

          <div className="gsap-fade-up mt-6 grid grid-cols-2 gap-6 border-y border-emerald-200/80 py-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Play Meadow</div>
              <div className="mt-1 text-xl font-extrabold text-emerald-600 font-mono-tabular">
                4.2 Acres
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Soccer Pitch</div>
              <div className="mt-1 text-xl font-extrabold text-sky-600 font-mono-tabular">
                All-Weather Turf
              </div>
            </div>
          </div>

          <ul className="gsap-fade-up mt-6 space-y-2.5 text-sm font-medium text-slate-700">
            <li>01. Double swing set and spinning carousel with happy riders</li>
            <li>02. Sunny timber tower and bright yellow playground slide</li>
            <li>03. Children running across green turf with a bouncing soccer ball</li>
          </ul>
        </div>

        {/* RIGHT DIV: Animated 3D Playground */}
        <div className="gsap-media flex items-center lg:col-span-7">
          <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border-4 border-white bg-[#DDF5E6] shadow-[0_24px_60px_-15px_rgba(22,163,74,0.22)] lg:h-[calc(100vh-9rem)]">
            <SceneViewport
              sceneFactory={createPlaygroundScene}
              fallbackBg="#DDF5E6"
              ariaLabel="3D Animated School Playground Scene"
            />
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-xl bg-white/94 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
              Drag to orbit playground
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
