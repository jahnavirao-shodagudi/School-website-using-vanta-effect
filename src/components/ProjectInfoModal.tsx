import { X } from 'lucide-react';

interface ProjectInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProjectInfoModal({ open, onClose }: ProjectInfoModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-info-title"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-white/12 bg-[#080C17] p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">School 3D Architecture Project</div>
            <h2
              id="project-info-title"
              className="mt-1 font-display text-xl font-semibold text-white"
            >
              Vanta Academy Spatial Masterplan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project overview"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          This interactive 3D campus model combines modular architectural buildings with a custom GLSL Vanta Rift shader sky, radial courtyard conduits, and real-time atmospheric lighting.
        </p>

        <div className="mt-5 space-y-3 border-y border-white/10 py-4 text-xs text-slate-300">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-400">Orbit &amp; Tilt Camera</span>
            <span className="font-mono-tabular text-slate-200">Left Click + Drag</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-400">Zoom &amp; Pan</span>
            <span className="font-mono-tabular text-slate-200">Scroll · Right Drag</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-400">Walk / Fly Across Quad</span>
            <span className="font-mono-tabular text-slate-200">W A S D · Arrow Keys</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-400">Inspect Any Building</span>
            <span className="font-mono-tabular text-slate-200">Click Building or Dock Tab</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-400">Toggle Controls (Zen Mode)</span>
            <span className="font-mono-tabular text-slate-200">Press H</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-400">
            6 Campus Wings · 30,050 m² Total Floor Area
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            Return to Campus
          </button>
        </div>
      </div>
    </div>
  );
}
