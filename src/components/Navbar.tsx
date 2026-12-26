import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: 'how-it-works' | 'meet-your-potato') => void;
  onStartRoasting: () => void;
  activeView: 'landing' | 'workspace' | 'loading' | 'report';
}

export function Navbar({
  onNavigateHome,
  onNavigateSection,
  onStartRoasting,
  activeView,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5DEC9]/90 bg-[#F8F5EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLink(onNavigateHome)}
          className="font-display text-xl font-bold tracking-tight text-[#29251F] transition-colors hover:text-[#7452A8] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Potato HR
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A5349]"
        >
          <button
            type="button"
            onClick={() => handleLink(() => onNavigateSection('how-it-works'))}
            className="border-b border-transparent py-1 transition-colors hover:border-[#7452A8] hover:text-[#29251F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => handleLink(() => onNavigateSection('meet-your-potato'))}
            className="border-b border-transparent py-1 transition-colors hover:border-[#7452A8] hover:text-[#29251F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Meet your Potato
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink(onStartRoasting)}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'workspace'
                ? 'bg-[#4C356F] text-[#FFFDF9]'
                : 'bg-[#7452A8] text-[#FFFDF9] hover:bg-[#4C356F]'
            }`}
          >
            Start roasting
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#29251F] transition-colors hover:bg-[#EEE7F4] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5DEC9] bg-[#FFFDF9] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateSection('how-it-works'))}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-[#29251F] hover:bg-[#EEE7F4]"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateSection('meet-your-potato'))}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-[#29251F] hover:bg-[#EEE7F4]"
            >
              Meet your Potato
            </button>
            <button
              type="button"
              onClick={() => handleLink(onStartRoasting)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-semibold text-[#7452A8] hover:bg-[#EEE7F4]"
            >
              Start roasting
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
