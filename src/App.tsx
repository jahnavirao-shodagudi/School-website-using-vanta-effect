import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Pause, Play, RotateCcw } from 'lucide-react';
import {
  ATMOSPHERE_PRESETS,
  CAMPUS_BUILDINGS,
  type AtmosphereId,
} from './data/campusData';
import { CampusCanvas } from './components/CampusCanvas';
import { BuildingDrawer } from './components/BuildingDrawer';
import { ProjectInfoModal } from './components/ProjectInfoModal';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);
  const [atmosphereId, setAtmosphereId] = useState<AtmosphereId>('vanta');
  const [riftIntensity, setRiftIntensity] = useState<number>(0.82);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [resetToken, setResetToken] = useState<number>(0);

  const selectedBuilding = selectedBuildingId
    ? CAMPUS_BUILDINGS.find((b) => b.id === selectedBuildingId) ?? null
    : null;

  const hoveredBuilding = hoveredBuildingId
    ? CAMPUS_BUILDINGS.find((b) => b.id === hoveredBuildingId) ?? null
    : null;

  const activePreset = ATMOSPHERE_PRESETS[atmosphereId];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (infoOpen) {
          setInfoOpen(false);
        } else if (selectedBuildingId) {
          setSelectedBuildingId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoOpen, selectedBuildingId]);

  const handleEnterTour = (initialBuildingId: string | null = null) => {
    setHasEntered(true);
    setSelectedBuildingId(initialBuildingId);
    setDockCollapsed(false);
  };

  const handleResetView = () => {
    setHasEntered(true);
    setSelectedBuildingId(null);
    setResetToken((n) => n + 1);
  };

  const handleStepBuilding = (direction: -1 | 1) => {
    const currentIndex = selectedBuildingId
      ? CAMPUS_BUILDINGS.findIndex((b) => b.id === selectedBuildingId)
      : 0;
    const nextIndex =
      (currentIndex + direction + CAMPUS_BUILDINGS.length) % CAMPUS_BUILDINGS.length;
    setSelectedBuildingId(CAMPUS_BUILDINGS[nextIndex].id);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#05070E] text-slate-100 select-none">
      {/* Dedicated Full-Viewport 3D WebGL Scene */}
      <CampusCanvas
        hasEntered={hasEntered}
        selectedBuildingId={selectedBuildingId}
        hoveredBuildingId={hoveredBuildingId}
        atmosphereId={atmosphereId}
        riftIntensity={riftIntensity}
        autoRotate={autoRotate}
        resetToken={resetToken}
        onSelectBuilding={(id) => {
          setHasEntered(true);
          setSelectedBuildingId(id);
        }}
        onHoverBuilding={setHoveredBuildingId}
      />

      {/* 3-Zone Top Navigation Bar */}
      <header className="pointer-events-auto fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-8 border-b border-white/10 bg-[#050811]/88 px-6 py-3.5">
        <button
          type="button"
          onClick={() => {
            setHasEntered(false);
            setSelectedBuildingId(null);
          }}
          className="font-display text-base font-semibold tracking-tight text-white hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
        >
          Vanta Academy
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={handleResetView}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleEnterTour('academic-hall')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Academic Hall
          </button>
          <button
            type="button"
            onClick={() => handleEnterTour('stem-lab')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            STEM Lab
          </button>
          <button
            type="button"
            onClick={() => handleEnterTour('rift-observatory')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Observatory
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Project Info
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {hasEntered ? (
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-4 py-2 text-xs font-medium text-white hover:bg-white/14 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset View
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleEnterTour(null)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="h-3.5 w-3.5" />
              Explore 3D
            </button>
          )}
        </div>
      </header>

      {/* Vanta Rift Landing Hero Overlay (Clears completely on Enter) */}
      {!hasEntered && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-[#05070E]/90 via-[#05070E]/20 to-transparent px-6 pb-10 pt-24 md:px-12 md:pb-14">
          <div className="pointer-events-auto max-w-xl">
            <div className="text-xs font-medium text-sky-300">
              Interactive 3D Campus Masterplan · 6 Architectural Wings
            </div>
            <h1 className="mt-2.5 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl text-balance">
              A Living School Campus Beneath the Vanta Rift
            </h1>
            <p className="mt-3.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Orbit six modular academic buildings linked by glowing courtyard conduits and an animated WebGL dimensional sky. Click any wing to inspect floor metrics, departments, and architectural design.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleEnterTour(null)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Campus 3D
              </button>
              <button
                type="button"
                onClick={() => handleEnterTour('rift-observatory')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0A0F1D]/85 px-4 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Inspect Rift Observatory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Hover Building Indicator */}
      {hasEntered && hoveredBuilding && hoveredBuilding.id !== selectedBuildingId && (
        <div className="pointer-events-none fixed left-1/2 top-18 z-20 -translate-x-1/2 rounded-lg border border-white/12 bg-[#080C17]/92 px-3.5 py-1.5 text-xs text-slate-200 shadow-lg">
          <span className="font-mono-tabular text-slate-400 mr-2">{hoveredBuilding.index}</span>
          <span className="font-medium text-white">{hoveredBuilding.name}</span>
          <span className="mx-2 text-slate-500">·</span>
          <span className="text-sky-300">Click to inspect</span>
        </div>
      )}

      {/* Selected Building Architectural Detail Drawer */}
      {hasEntered && selectedBuilding && (
        <BuildingDrawer
          building={selectedBuilding}
          onClose={() => setSelectedBuildingId(null)}
          onPrev={() => handleStepBuilding(-1)}
          onNext={() => handleStepBuilding(1)}
        />
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {hasEntered && (
        <div
          className={`pointer-events-none fixed bottom-5 left-1/2 z-20 w-[min(940px,94vw)] -translate-x-1/2 transition-transform duration-200 ease-out ${
            dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
          }`}
        >
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((c) => !c)}
              aria-label={dockCollapsed ? 'Show campus controls' : 'Hide campus controls'}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/12 bg-[#080C17]/92 px-3.5 py-1 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Show Controls
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Hide Controls
                </>
              )}
            </button>
          </div>

          <div className="pointer-events-auto rounded-xl border border-white/12 bg-[#080C17]/92 p-3 shadow-2xl">
            {/* Campus Building & Overview Camera Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5 border-b border-white/10">
              <button
                type="button"
                onClick={handleResetView}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedBuildingId === null
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                Campus Overview
              </button>
              {CAMPUS_BUILDINGS.map((b) => {
                const active = selectedBuildingId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBuildingId(b.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {b.index}. {b.shortName}
                  </button>
                );
              })}
            </div>

            {/* Vanta Rift Shader Controls, Atmosphere Switcher & Orbit Toggle */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span className="mr-1 text-xs text-slate-400 whitespace-nowrap">
                  Atmosphere
                </span>
                {(Object.keys(ATMOSPHERE_PRESETS) as AtmosphereId[]).map((id) => {
                  const preset = ATMOSPHERE_PRESETS[id];
                  const active = atmosphereId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAtmosphereId(id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white/14 text-white border border-white/20'
                          : 'text-slate-400 hover:bg-white/8 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: preset.accentHex }}
                        aria-hidden="true"
                      />
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2.5 text-xs text-slate-300 whitespace-nowrap">
                  <span className="text-slate-400">Rift Intensity</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={riftIntensity}
                    onChange={(e) => setRiftIntensity(parseFloat(e.target.value))}
                    className="rift-slider w-24 sm:w-28"
                    aria-label="Vanta Rift shader intensity"
                  />
                  <span
                    className="w-9 text-right font-mono-tabular text-xs"
                    style={{ color: activePreset.accentHex }}
                  >
                    {Math.round(riftIntensity * 100)}%
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {autoRotate ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause Orbit
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Auto Orbit
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Overview & Controls Modal */}
      <ProjectInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  );
}
