interface FooterProps {
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: 'how-it-works' | 'meet-your-potato') => void;
  onStartRoasting: () => void;
}

export function Footer({
  onNavigateHome,
  onNavigateSection,
  onStartRoasting,
}: FooterProps) {
  return (
    <footer className="no-print border-t border-[#E5DEC9] bg-[#F8F5EE] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-display text-lg font-bold text-[#29251F] cursor-pointer"
            >
              Potato HR
            </button>
            <p className="mt-1.5 max-w-xs text-sm text-[#5A5349]">
              Professionally roasted. Personally offended. Constructive resume
              feedback with zero corporate fluff.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#5A5349]">
            <button
              type="button"
              onClick={() => onNavigateSection('how-it-works')}
              className="hover:text-[#29251F] cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('meet-your-potato')}
              className="hover:text-[#29251F] cursor-pointer"
            >
              Meet your Potato
            </button>
            <button
              type="button"
              onClick={onStartRoasting}
              className="font-semibold text-[#7452A8] hover:text-[#4C356F] cursor-pointer"
            >
              Start roasting
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E5DEC9] pt-6 text-xs leading-relaxed text-[#827B70]">
          <p>
            Privacy first: Resumes are never stored in browser local storage or
            permanently saved by Potato HR. Extracted text is transmitted to the
            configured AI provider solely to generate your report. Scores are
            editorial assessments, not ATS predictions.
          </p>
          <p className="mt-2">© {new Date().getFullYear()} Potato HR</p>
        </div>
      </div>
    </footer>
  );
}
