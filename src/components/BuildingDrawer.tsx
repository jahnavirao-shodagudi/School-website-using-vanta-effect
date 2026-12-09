import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CampusBuilding } from '../data/campusData';

interface BuildingDrawerProps {
  building: CampusBuilding;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function BuildingDrawer({
  building,
  onClose,
  onPrev,
  onNext,
}: BuildingDrawerProps) {
  return (
    <aside
      aria-label={`${building.name} details`}
      className="pointer-events-auto fixed left-5 top-20 z-20 w-[min(360px,calc(100vw-2.5rem))] rounded-xl border border-white/10 bg-[#080C17]/92 p-5 text-slate-100 shadow-2xl transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-tabular">
            <span>{building.index}</span>
            <span aria-hidden="true">·</span>
            <span>{building.wing}</span>
            <span aria-hidden="true">·</span>
            <span>{building.floors}</span>
          </div>
          <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-white text-balance">
            {building.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close building details"
          className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-300">
        {building.summary}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-4 border-y border-white/10 py-3">
        <div>
          <div className="text-xs text-slate-400">Capacity</div>
          <div className="mt-0.5 text-sm font-medium text-white font-mono-tabular">
            {building.capacity}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Gross Area</div>
          <div className="mt-0.5 text-sm font-medium text-white font-mono-tabular">
            {building.area}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="text-xs text-slate-400">Departments</div>
        <p className="mt-1 text-xs leading-relaxed text-slate-200">
          {building.departments.join(' · ')}
        </p>
      </div>

      <div className="mt-3.5">
        <div className="text-xs text-slate-400">Architectural Design</div>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          {building.architecturalNote}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Campus Overview
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous building"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next building"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
