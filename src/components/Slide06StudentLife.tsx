import { SceneViewport } from './SceneViewport';
import { createStudentLifeScene } from '../scenes/StudentLifeScene';
import { AnimatedHeading } from './AnimatedHeading';

export function Slide06StudentLife() {
  return (
    <section
      id="slide-student-life"
      className="relative flex min-h-screen w-full items-center bg-[#FDF4FA] px-6 py-24 text-slate-900 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        {/* LEFT DIV: Text */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="gsap-fade-up text-xs font-semibold text-pink-600 font-mono-tabular">
            06 · Community &amp; Clubs
          </div>
          <AnimatedHeading
            as="h2"
            text="DISCOVER YOUR TALENT"
            className="mt-2.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl text-balance"
          />
          <p className="gsap-fade-up mt-4 text-base leading-relaxed text-slate-600">
            From science experiments to artistic expression and sports, discover endless opportunities to explore your interests and shine.
          </p>

          <div className="gsap-fade-up mt-6 grid grid-cols-2 gap-6 border-y border-pink-200/80 py-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Student Clubs</div>
              <div className="mt-1 text-xl font-extrabold text-pink-600 font-mono-tabular">
                28 Active
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Annual Festivals</div>
              <div className="mt-1 text-xl font-extrabold text-violet-600 font-mono-tabular">
                12 Events
              </div>
            </div>
          </div>

          <ul className="gsap-fade-up mt-6 space-y-2.5 text-sm font-medium text-slate-700">
            <li>01. Hands-on courtyard science experiments &amp; glowing chemistry demos</li>
            <li>02. Outdoor art easels for painting, sketching, and creative clubs</li>
            <li>03. Umbrella reading tables beside friendly basketball courts</li>
          </ul>
        </div>

        {/* RIGHT DIV: Animated 3D Student Life Scene */}
        <div className="gsap-media flex items-center lg:col-span-7">
          <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border-4 border-white bg-[#F6EDE7] shadow-[0_24px_60px_-15px_rgba(236,72,153,0.2)] lg:h-[calc(100vh-9rem)]">
            <SceneViewport
              sceneFactory={createStudentLifeScene}
              fallbackBg="#F6EDE7"
              ariaLabel="3D Animated Student Life Courtyard Scene"
            />
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-xl bg-white/94 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
              Drag to orbit student courtyard
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
