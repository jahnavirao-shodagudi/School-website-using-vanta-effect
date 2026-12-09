import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { SlideNavDots } from './components/SlideNavDots';
import { Slide01Hero } from './components/Slide01Hero';
import { Slide02BusArrival } from './components/Slide02BusArrival';
import { Slide03Classroom } from './components/Slide03Classroom';
import { Slide04Playground } from './components/Slide04Playground';
import { Slide05Facilities } from './components/Slide05Facilities';
import { Slide06StudentLife } from './components/Slide06StudentLife';
import { Slide07Final } from './components/Slide07Final';
import { GoogleDocsModal, type DocsDraftPreset } from './components/GoogleDocsModal';
import { SLIDE_SECTIONS, type CampusWing } from './data/schoolData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [docsOpen, setDocsOpen] = useState(false);
  const [docsDraft, setDocsDraft] = useState<DocsDraftPreset | null>(null);

  const handleOpenDocsWithDraft = useCallback((title: string, body: string) => {
    setDocsDraft({ title, body });
    setDocsOpen(true);
  }, []);

  const handleExportWingToDocs = useCallback((wing: CampusWing) => {
    setDocsDraft({
      title: `VANTA SCHOOL — ${wing.name}`,
      body: `Wing: ${wing.name} (${wing.zone})\nArea: ${wing.area}\nCapacity: ${wing.capacity}\n\nSummary:\n${wing.summary}\n\nKey Facilities:\n- ${wing.facilities.join('\n- ')}\n`,
    });
    setDocsOpen(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Track global vertical scroll progress and currently visible slide index
  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      setScrollProgress(Math.min(Math.max(window.scrollY / maxScroll, 0), 1));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    const ratios = new Map<string, number>();
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }
        let bestId = SLIDE_SECTIONS[0].id;
        let bestRatio = -1;
        for (const slide of SLIDE_SECTIONS) {
          const r = ratios.get(slide.id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = slide.id;
          }
        }
        const idx = SLIDE_SECTIONS.findIndex((s) => s.id === bestId);
        if (idx >= 0) {
          setActiveSlideIndex(idx);
        }
      },
      { threshold: [0.15, 0.35, 0.55, 0.75] },
    );

    for (const slide of SLIDE_SECTIONS) {
      const el = document.getElementById(slide.id);
      if (el) sectionObserver.observe(el);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      sectionObserver.disconnect();
    };
  }, []);

  // GSAP letter-by-letter heading animations, fade-up paragraphs, and media entrance reveals
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Hero immediate staggered letter & fade-up entrance
      const heroLetters = root.querySelectorAll('#slide-hero .gsap-letter');
      if (heroLetters.length > 0) {
        gsap.fromTo(
          heroLetters,
          { y: 28, scale: 0.72, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            stagger: 0.045,
            ease: 'back.out(1.7)',
            clearProps: 'transform,opacity',
          },
        );
      }

      const heroFade = root.querySelectorAll('#slide-hero .gsap-fade-up');
      if (heroFade.length > 0) {
        gsap.fromTo(
          heroFade,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.12,
            delay: 0.25,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      // Slides 02–07 scroll-triggered animations
      SLIDE_SECTIONS.slice(1).forEach((slide, idx) => {
        const triggerEl = `#${slide.id}`;
        const letters = root.querySelectorAll(`${triggerEl} .gsap-letter`);
        const fadeUps = root.querySelectorAll(`${triggerEl} .gsap-fade-up`);
        const mediaBlocks = root.querySelectorAll(`${triggerEl} .gsap-media`);

        if (letters.length > 0) {
          gsap.fromTo(
            letters,
            { y: 22, opacity: 0, scale: 0.85 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.5,
              stagger: 0.025,
              ease: idx % 2 === 0 ? 'back.out(1.4)' : 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: triggerEl,
                start: 'top 82%',
                once: true,
              },
            },
          );
        }

        if (fadeUps.length > 0) {
          gsap.fromTo(
            fadeUps,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: triggerEl,
                start: 'top 80%',
                once: true,
              },
            },
          );
        }

        if (mediaBlocks.length > 0) {
          gsap.fromTo(
            mediaBlocks,
            { y: 28, scale: 0.96, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: triggerEl,
                start: 'top 82%',
                once: true,
              },
            },
          );
        }
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen w-full selection:bg-sky-400/30 selection:text-slate-900">
      <Navbar
        activeSlideIndex={activeSlideIndex}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
        onOpenDocs={() => setDocsOpen(true)}
      />

      <SlideNavDots
        activeSlideIndex={activeSlideIndex}
        onNavigate={scrollToSection}
      />

      <main ref={mainRef}>
        <Slide01Hero onExplore={() => scrollToSection('slide-arrival')} />
        <Slide02BusArrival />
        <Slide03Classroom />
        <Slide04Playground />
        <Slide05Facilities onExportWingToDocs={handleExportWingToDocs} />
        <Slide06StudentLife />
        <Slide07Final
          onNavigate={scrollToSection}
          onOpenDocsWithDraft={handleOpenDocsWithDraft}
        />
      </main>

      <GoogleDocsModal
        open={docsOpen}
        onClose={() => setDocsOpen(false)}
        draftPreset={docsDraft}
        onClearDraft={() => setDocsDraft(null)}
      />
    </div>
  );
}
