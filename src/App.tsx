import { MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { HowItWorksSection } from './components/HowItWorksSection.tsx';
import { LoadingStage } from './components/LoadingStage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PersonalityGallery } from './components/PersonalityGallery.tsx';
import { RoastReportView } from './components/RoastReportView.tsx';
import {
  RoastWorkspace,
  type UploadedResumeState,
} from './components/RoastWorkspace.tsx';
import type { DisplayError } from './components/ErrorBanner.tsx';
import { checkApiHealth, requestResumeRoast } from './services/roastApi.ts';
import type {
  ExperienceLevelId,
  IntensityId,
  PersonalityId,
  RoastApiMeta,
  RoastReport,
} from './shared/types.ts';

type ActiveView = 'landing' | 'workspace' | 'loading' | 'report';

export default function App() {
  const [view, setView] = useState<ActiveView>('landing');
  const [resume, setResume] = useState<UploadedResumeState | null>(null);
  const [personality, setPersonality] = useState<PersonalityId>('bossy');
  const [intensity, setIntensity] = useState<IntensityId>('medium');
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevelId | ''>('');
  const [additionalContext, setAdditionalContext] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<DisplayError | null>(null);
  const [report, setReport] = useState<RoastReport | null>(null);
  const [reportMeta, setReportMeta] = useState<RoastApiMeta | null>(null);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    void checkApiHealth().then((health) => {
      if (active && health) {
        setServerConfigured(health.configured);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setView('landing');
    scrollToTop();
  };

  const handleNavigateSection = (sectionId: 'how-it-works' | 'meet-your-potato') => {
    if (view !== 'landing') {
      setView('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartRoasting = (presetPersonality?: PersonalityId) => {
    if (presetPersonality) {
      setPersonality(presetPersonality);
    }
    setApiError(null);
    setView('workspace');
    scrollToTop();
  };

  const handleSubmitRoast = async () => {
    if (!resume || isSubmitting) return;
    setIsSubmitting(true);
    setApiError(null);
    setView('loading');
    scrollToTop();

    try {
      const response = await requestResumeRoast({
        resumeText: resume.text,
        personality,
        intensity,
        targetRole: targetRole.trim() || undefined,
        experienceLevel: experienceLevel || undefined,
        additionalContext: additionalContext.trim() || undefined,
      });

      if (!response.ok) {
        if (response.error.code === 'MISSING_API_KEY') {
          setServerConfigured(false);
        }
        setApiError({
          code: response.error.code,
          title: response.error.title,
          message: response.error.message,
          actionHint: response.error.actionHint,
          retryable: response.error.retryable,
        });
        setView('workspace');
        return;
      }

      setReport(response.report);
      setReportMeta(response.meta);
      setServerConfigured(true);
      setView('report');
      scrollToTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoastAnother = () => {
    setApiError(null);
    setView('workspace');
    scrollToTop();
  };

  const handleClearAll = () => {
    setResume(null);
    setReport(null);
    setReportMeta(null);
    setTargetRole('');
    setExperienceLevel('');
    setAdditionalContext('');
    setApiError(null);
    setView('workspace');
    scrollToTop();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#F8F5EE] text-[#29251F]">
        <Navbar
          activeView={view}
          onNavigateHome={handleNavigateHome}
          onNavigateSection={handleNavigateSection}
          onStartRoasting={() => handleStartRoasting()}
        />

        <main className="flex-1">
          {view === 'landing' && (
            <>
              <HeroSection
                onStartRoasting={handleStartRoasting}
                onMeetPotatoes={() => handleNavigateSection('meet-your-potato')}
              />
              <HowItWorksSection />
              <PersonalityGallery
                selectedPersonality={personality}
                onSelectPersonality={(id) => handleStartRoasting(id)}
              />
              {/* Bottom CTA Band */}
              <section className="bg-[#FFFDF9] py-16 sm:py-20">
                <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
                  <p className="text-xs font-medium text-[#7452A8]">
                    Professionally roasted. Personally offended.
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-tight tracking-[-0.025em] text-[#29251F] text-balance">
                    Ready to find out what your bullet points are really saying?
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5A5349] sm:text-base">
                    No sign-up wall. Upload your PDF, DOCX, or TXT and get honest,
                    shareable feedback grounded strictly in what you wrote.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleStartRoasting()}
                    className="mt-7 inline-flex min-h-[50px] items-center justify-center rounded-2xl bg-[#7452A8] px-7 py-3 text-sm font-bold text-[#FFFDF9] editorial-shadow transition-colors hover:bg-[#4C356F] cursor-pointer"
                  >
                    Roast my resume
                  </button>
                </div>
              </section>
            </>
          )}

          {view === 'workspace' && (
            <RoastWorkspace
              resume={resume}
              onResumeChange={setResume}
              personality={personality}
              onPersonalityChange={setPersonality}
              intensity={intensity}
              onIntensityChange={setIntensity}
              targetRole={targetRole}
              onTargetRoleChange={setTargetRole}
              experienceLevel={experienceLevel}
              onExperienceLevelChange={setExperienceLevel}
              additionalContext={additionalContext}
              onAdditionalContextChange={setAdditionalContext}
              onSubmit={() => void handleSubmitRoast()}
              isSubmitting={isSubmitting}
              apiError={apiError}
              onDismissApiError={() => setApiError(null)}
              onBackHome={handleNavigateHome}
              serverConfigured={serverConfigured}
            />
          )}

          {view === 'loading' && (
            <LoadingStage selectedPersonality={personality} />
          )}

          {view === 'report' && report && reportMeta && (
            <RoastReportView
              report={report}
              meta={reportMeta}
              onRoastAnother={handleRoastAnother}
              onClearAll={handleClearAll}
            />
          )}
        </main>

        <Footer
          onNavigateHome={handleNavigateHome}
          onNavigateSection={handleNavigateSection}
          onStartRoasting={() => handleStartRoasting()}
        />
      </div>
    </MotionConfig>
  );
}
