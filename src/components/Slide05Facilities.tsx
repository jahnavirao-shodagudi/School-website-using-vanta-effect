import { useCallback, useRef, useState } from 'react';
import { FileText, RotateCcw, Sun } from 'lucide-react';
import { SceneViewport, type SceneFactoryContext } from './SceneViewport';
import { createCampusScene, type CampusSceneControls } from '../scenes/CampusScene';
import { AnimatedHeading } from './AnimatedHeading';
import {
  CAMPUS_WINGS,
  DAYLIGHT_PRESETS,
  type CampusWing,
  type DaylightMode,
} from '../data/schoolData';

interface Slide05FacilitiesProps {
  onExportWingToDocs?: (wing: CampusWing) => void;
}

function sliderToDaylightMode(val: number): DaylightMode {
  if (val < 0.34) return 'morning';
  if (val < 0.67) return 'afternoon';
  return 'sunset';
}

export function Slide05Facilities({ onExportWingToDocs }: Slide05FacilitiesProps) {
  const [selectedWingId, setSelectedWingId] = useState<string | null>(null);
  const [daylightSlider, setDaylightSlider] = useState<number>(0.15);
  const [prismIntensity, setPrismIntensity] = useState<number>(0.72);
  const [resetToken, setResetToken] = useState<number>(0);

  const daylightMode = sliderToDaylightMode(daylightSlider);

  const controlsRef = useRef<CampusSceneControls>({
    daylightMode,
    prismIntensity,
    selectedWingId,
    resetToken,
  });
  controlsRef.current = {
    daylightMode,
    prismIntensity,
    selectedWingId,
    resetToken,
  };

  const handleSelectWing = useCallback((wingId: string | null) => {
    setSelectedWingId((prev) => (prev === wingId ? null : wingId));
  }, []);

  const handleResetCamera = useCallback(() => {
    setSelectedWingId(null);
    setResetToken((n) => n + 1);
  }, []);

  const campusFactory = useCallback(
    (ctx: SceneFactoryContext) => createCampusScene(ctx, controlsRef, handleSelectWing),
    [handleSelectWing],
  );

  const selectedWing: CampusWing | undefined = CAMPUS_WINGS.find(
    (wing) => wing.id === selectedWingId,
  );
  const activePreset = DAYLIGHT_PRESETS[daylightMode];

  return (
    <section
      id="slide-facilities"
      className="relative flex min-h-screen w-full items-center bg-[#F3F8FF] px-6 py-24 text-slate-900 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* LEFT DIV: Interactive 3D Campus Model + Bottom Control Dock */}
        <div className="gsap-media flex flex-col justify-center gap-3.5 lg:order-1 lg:col-span-7">
          <div className="relative h-[400px] w-full overflow-hidden rounded-3xl border-4 border-white bg-[#D9ECFF] shadow-[0_24px_60px_-15px_rgba(124,58,237,0.2)] lg:h-[calc(100vh-14.5rem)]">
            <SceneViewport
              sceneFactory={campusFactory}
              fallbackBg={activePreset.fogColor}
              ariaLabel="Interactive 3D Six-Wing Vanta School Campus"
            />
            <div className="pointer-events-none absolute top-4 left-4 rounded-xl bg-white/94 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
              {selectedWing ? `Focused: ${selectedWing.shortName}` : 'Click any 3D building · Drag to orbit'}
            </div>
          </div>

          {/* Bottom Control Dock: Daylight Atmosphere Slider & Vanta Rift Prism Slider */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white px-5 py-3.5 shadow-sm">
            <div className="flex flex-1 min-w-[220px] items-center gap-3">
              <Sun className="h-4 w-4 shrink-0 text-amber-500" />
              <label
                htmlFor="daylight-atmosphere-slider"
                className="text-xs font-semibold text-slate-600 whitespace-nowrap"
              >
                Daylight
              </label>
              <input
                id="daylight-atmosphere-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={daylightSlider}
                onChange={(e) => setDaylightSlider(parseFloat(e.target.value))}
                className="rift-slider w-24 sm:w-32"
              />
              <span className="min-w-[82px] text-xs font-bold text-amber-600 whitespace-nowrap">
                {activePreset.label}
              </span>
            </div>

            <div className="flex flex-1 min-w-[220px] items-center justify-end gap-3">
              <label
                htmlFor="vanta-prism-slider"
                className="text-xs font-semibold text-slate-600 whitespace-nowrap"
              >
                Vanta Rift Prism
              </label>
              <input
                id="vanta-prism-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={prismIntensity}
                onChange={(e) => setPrismIntensity(parseFloat(e.target.value))}
                className="rift-slider w-24 sm:w-32"
              />
              <span className="w-10 text-right text-xs font-bold text-violet-600 font-mono-tabular">
                {Math.round(prismIntensity * 100)}%
              </span>
              {selectedWingId && (
                <button
                  type="button"
                  onClick={handleResetCamera}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT DIV: Heading, 6 Facility Cards & Selected Wing Detail Panel */}
        <div className="flex flex-col justify-center lg:order-2 lg:col-span-5">
          <div className="gsap-fade-up text-xs font-semibold text-violet-600 font-mono-tabular">
            05 · Campus Architecture
          </div>
          <AnimatedHeading
            as="h2"
            text="EXPLORE OUR CAMPUS"
            className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[44px] text-balance"
          />
          <p className="gsap-fade-up mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every corner of our campus is designed to inspire discovery, creativity and excellence.
          </p>

          {/* Six Interactive Facility Cards */}
          <div className="gsap-fade-up mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CAMPUS_WINGS.map((wing) => {
              const isSelected = wing.id === selectedWingId;
              return (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => handleSelectWing(wing.id)}
                  aria-pressed={isSelected}
                  className={`rounded-2xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-sky-500 bg-white shadow-md ring-2 ring-sky-400/30'
                      : 'border-slate-200/90 bg-white/85 hover:border-sky-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400 font-mono-tabular">
                      {wing.index} · {wing.zone}
                    </span>
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: wing.accentColor }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-1 font-display text-xs font-bold leading-snug text-slate-900 sm:text-[13px]">
                    {wing.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Wing Details Panel */}
          <div className="gsap-fade-up mt-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
            {selectedWing ? (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-sky-700 font-mono-tabular">
                      {selectedWing.index} · {selectedWing.zone} · {selectedWing.area} · {selectedWing.capacity}
                    </div>
                    <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                      {selectedWing.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetCamera}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Camera
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {selectedWing.summary}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    {selectedWing.facilities.join(' · ')}
                  </span>
                  {onExportWingToDocs && (
                    <button
                      type="button"
                      onClick={() => onExportWingToDocs(selectedWing)}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileText className="h-3 w-3" />
                      Save to Google Docs
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs leading-relaxed text-slate-600">
                  Select any wing card or click a 3D building on the left to zoom in and explore its studios, laboratories, and spaces.
                </p>
                <span className="text-[11px] font-bold text-sky-700 font-mono-tabular whitespace-nowrap shrink-0">
                  6 WINGS
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
