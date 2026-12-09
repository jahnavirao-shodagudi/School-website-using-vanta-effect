import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { SceneViewport } from './SceneViewport';
import { createFinalSunsetScene } from '../scenes/CampusScene';
import { AnimatedHeading } from './AnimatedHeading';
import { SLIDE_SECTIONS } from '../data/schoolData';

interface Slide07FinalProps {
  onNavigate: (sectionId: string) => void;
  onOpenDocsWithDraft?: (title: string, body: string) => void;
}

const GRADE_OPTIONS = [
  'Kindergarten – Grade 2',
  'Grades 3 – 5 (Primary)',
  'Grades 6 – 8 (Middle School)',
  'Grades 9 – 12 (Senior Academy)',
];

export function Slide07Final({ onNavigate, onOpenDocsWithDraft }: Slide07FinalProps) {
  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [grade, setGrade] = useState(GRADE_OPTIONS[1]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    grade: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter the student or guardian name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setErrorMsg(null);
    setSubmittedRecord({
      name: trimmedName,
      email: trimmedEmail,
      grade,
    });
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setStudentName('');
    setEmail('');
    setNotes('');
    setErrorMsg(null);
  };

  return (
    <section
      id="slide-final"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#FDE8BE] text-white"
    >
      {/* Golden-Hour 3D Campus Reveal */}
      <div className="absolute inset-0 z-0">
        <SceneViewport
          sceneFactory={createFinalSunsetScene}
          fallbackBg="#FDE8BE"
          ariaLabel="Vanta School Golden Hour Campus Reveal"
        />
      </div>

      {/* Warm Golden-Hour Contrast Scrim */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-indigo-950/55 via-amber-950/35 to-indigo-950/80"
        aria-hidden="true"
      />

      {/* Main Content */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-6 pb-10 pt-28 lg:grid-cols-12 lg:px-14">
        <div className="lg:col-span-6">
          <div className="gsap-fade-up text-xs font-semibold tracking-widest text-amber-200 font-mono-tabular">
            07 · GOLDEN HOUR FINALE
          </div>

          <AnimatedHeading
            as="h2"
            text="THE FUTURE STARTS HERE."
            className="mt-3 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white drop-shadow-sm sm:text-6xl text-balance"
          />

          <p className="gsap-fade-up mt-4 max-w-xl text-base leading-relaxed text-amber-50 sm:text-lg">
            At VANTA SCHOOL, every dream has the space to grow. Book a family campus tour or request the 2026–2027 admissions prospectus.
          </p>

          <div className="gsap-fade-up mt-7 inline-block rounded-2xl bg-white/94 px-5 py-2.5 shadow-lg">
            <span className="font-hero text-2xl font-bold tracking-tight vanta-hero-gradient sm:text-3xl">
              VANTA SCHOOL
            </span>
          </div>

          <div className="gsap-fade-up mt-6 space-y-2.5 text-sm font-medium text-amber-50">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-amber-300 shrink-0" />
              <span>admissions@vantaschool.edu</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-amber-300 shrink-0" />
              <span className="font-mono-tabular">+1 (415) 890-4200</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-amber-300 shrink-0" />
              <span>400 Horizon Boulevard, Sunridge Valley</span>
            </div>
          </div>
        </div>

        {/* Bright Ivory Admission Enquiry Card */}
        <div className="gsap-media lg:col-span-6">
          <div className="rounded-3xl border-4 border-white/90 bg-white/96 p-6 text-slate-900 shadow-2xl sm:p-8">
            <div className="text-xs font-bold tracking-wider text-violet-600 font-mono-tabular">
              ADMISSIONS ENQUIRY
            </div>
            <h3 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
              Begin Your Child&apos;s Journey
            </h3>

            {submittedRecord ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-display text-base font-bold text-slate-900">
                      Enquiry Received
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Thank you, <span className="font-semibold text-slate-900">{submittedRecord.name}</span>. Our admissions counselor will send the prospectus for <span className="font-semibold text-slate-900">{submittedRecord.grade}</span> to <span className="font-semibold text-sky-700">{submittedRecord.email}</span>.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {onOpenDocsWithDraft && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenDocsWithDraft(
                              `VANTA SCHOOL Admission Enquiry — ${submittedRecord.name}`,
                              `Student / Guardian: ${submittedRecord.name}\nEmail: ${submittedRecord.email}\nGrade Level: ${submittedRecord.grade}\nNotes: ${notes.trim() || 'Campus tour requested'}\n`,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Save Summary to Google Docs
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleResetForm}
                        className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="admission-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Student or Guardian Name
                  </label>
                  <input
                    id="admission-name"
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admission-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Email Address
                    </label>
                    <input
                      id="admission-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admission-grade"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Grade Level
                    </label>
                    <select
                      id="admission-grade"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    >
                      {GRADE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admission-notes"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Interests or Campus Visit Preference (Optional)
                  </label>
                  <textarea
                    id="admission-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Robotics lab, performing arts, morning campus tour..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-semibold text-rose-600">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-sky-500 via-violet-500 to-pink-500 px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 transition-opacity"
                >
                  Submit Admission Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-20 border-t border-white/20 bg-indigo-950/75 px-6 py-5 lg:px-14">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-amber-50/90 sm:flex-row">
          <div>&copy; 2026 VANTA SCHOOL · Sunridge Valley</div>

          <nav aria-label="Footer slide links" className="flex flex-wrap items-center justify-center gap-4">
            {SLIDE_SECTIONS.slice(0, 6).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate(s.id)}
                className="text-white/90 hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                {s.label}
              </button>
            ))}
            {onOpenDocsWithDraft && (
              <button
                type="button"
                onClick={() => onOpenDocsWithDraft('VANTA SCHOOL Notes', '')}
                className="font-semibold text-amber-200 hover:text-amber-100 transition-colors whitespace-nowrap"
              >
                School Docs
              </button>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors"
            >
              YouTube
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </section>
  );
}
