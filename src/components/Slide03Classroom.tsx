import { SceneViewport } from './SceneViewport';
import { createClassroomScene } from '../scenes/ClassroomScene';
import { AnimatedHeading } from './AnimatedHeading';

export function Slide03Classroom() {
  return (
    <section
      id="slide-classroom"
      className="relative flex min-h-screen w-full items-center bg-[#FFF9EE] px-6 py-24 text-slate-900 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        {/* LEFT DIV: Animated 3D Classroom Visual */}
        <div className="gsap-media flex items-center lg:order-1 lg:col-span-7">
          <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border-4 border-white bg-[#E6F4FF] shadow-[0_24px_60px_-15px_rgba(245,158,11,0.22)] lg:h-[calc(100vh-9rem)]">
            <SceneViewport
              sceneFactory={createClassroomScene}
              fallbackBg="#E6F4FF"
              ariaLabel="3D Animated Colorful Classroom Scene"
            />
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-xl bg-white/94 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
              Drag to orbit sunlit classroom
            </div>
          </div>
        </div>

        {/* RIGHT DIV: Text */}
        <div className="flex flex-col justify-center lg:order-2 lg:col-span-5">
          <div className="gsap-fade-up text-xs font-semibold text-pink-600 font-mono-tabular">
            03 · Interactive Learning
          </div>
          <AnimatedHeading
            as="h2"
            text="LEARNING IS AN ADVENTURE"
            className="mt-2.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl text-balance"
          />
          <p className="gsap-fade-up mt-4 text-base leading-relaxed text-slate-600">
            Every question opens a new door. Discover a classroom where curiosity grows, imagination shines and knowledge comes alive.
          </p>

          <div className="gsap-fade-up mt-6 grid grid-cols-2 gap-6 border-y border-amber-200/80 py-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Faculty Ratio</div>
              <div className="mt-1 text-xl font-extrabold text-pink-600 font-mono-tabular">
                1 : 14
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Skylight Studios</div>
              <div className="mt-1 text-xl font-extrabold text-violet-600 font-mono-tabular">
                32 Rooms
              </div>
            </div>
          </div>

          <ul className="gsap-fade-up mt-6 space-y-2.5 text-sm font-medium text-slate-700">
            <li>01. Animated teacher guiding geometry &amp; solar system lessons</li>
            <li>02. Colorful desks, globes, and sunlit skylight ceilings</li>
            <li>03. Drag inside the 3D frame to inspect students and chalkboard</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
