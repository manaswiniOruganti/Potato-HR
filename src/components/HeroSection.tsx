import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HERO_QUIPS } from '../shared/constants.ts';
import { PERSONALITIES, PERSONALITY_BY_ID } from '../shared/personalities.ts';
import type { PersonalityId } from '../shared/types.ts';
import { PotatoAvatar } from './PotatoAvatar.tsx';

interface HeroSectionProps {
  onStartRoasting: (personalityId?: PersonalityId) => void;
  onMeetPotatoes: () => void;
}

export function HeroSection({ onStartRoasting, onMeetPotatoes }: HeroSectionProps) {
  const [quipIndex, setQuipIndex] = useState(0);
  const [heroPersonality, setHeroPersonality] = useState<PersonalityId>('bossy');

  useEffect(() => {
    const interval = setInterval(() => {
      setQuipIndex((prev) => (prev + 1) % HERO_QUIPS.length);
    }, 4600);
    return () => clearInterval(interval);
  }, []);

  const currentPersona = PERSONALITY_BY_ID[heroPersonality];

  return (
    <section className="paper-surface relative overflow-hidden border-b border-[#E5DEC9]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#7452A8]">
              We don&rsquo;t judge people. Just their bullet points.
            </p>

            <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.35rem,4.6vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#29251F] text-balance">
              Your resume walked in. Potato has opinions.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5A5349] sm:text-lg">
              Upload your resume, choose your favourite professional menace and receive
              the career feedback nobody in your life was brave enough to give.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onStartRoasting(heroPersonality)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#7452A8] px-6 py-3 text-sm font-semibold text-[#FFFDF9] editorial-shadow transition-all hover:bg-[#4C356F] active:translate-y-px whitespace-nowrap shrink-0 cursor-pointer"
              >
                Roast my resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onMeetPotatoes}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#D8CFC0] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#29251F] transition-colors hover:border-[#7452A8] hover:text-[#4C356F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Meet the Potatoes
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-7 text-xs text-[#827B70]">
              Supports PDF, DOCX &amp; TXT up to 5 MB · No account required · Built for students, freshers &amp; experienced pros
            </p>
          </div>

          {/* Mascot Showcase Column */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 editorial-shadow sm:p-7">
              {/* Hand-drawn style quiet tape note */}
              <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
                <span className="font-display text-xs font-semibold text-[#4C356F]">
                  {currentPersona.name}
                </span>
                <span className="text-xs text-[#827B70]">
                  Desk {currentPersona.orderNumber} / 06
                </span>
              </div>

              {/* Rotating Speech Bubble */}
              <div className="relative mt-4 min-h-[78px] rounded-2xl bg-[#EEE7F4] px-4 py-3.5 text-sm leading-snug text-[#29251F]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={quipIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-medium text-[#4C356F]"
                  >
                    &ldquo;{HERO_QUIPS[quipIndex]}&rdquo;
                  </motion.p>
                </AnimatePresence>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-10 h-4 w-4 rotate-45 bg-[#EEE7F4]"
                />
              </div>

              {/* Animated Potato Mascot */}
              <div className="relative mt-3 flex items-center justify-center rounded-2xl bg-[#F8F5EE] px-4 py-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={heroPersonality}
                    initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.96, rotate: 2 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <PotatoAvatar
                        personalityId={heroPersonality}
                        className="h-56 w-56 sm:h-64 sm:w-64"
                        priority
                      />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive Mascot Preview Switcher */}
              <div className="mt-4">
                <p className="mb-2 text-xs text-[#827B70]">Preview a reviewer on duty</p>
                <div className="flex flex-wrap gap-1.5">
                  {PERSONALITIES.map((p) => {
                    const isActive = p.id === heroPersonality;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setHeroPersonality(p.id);
                          setQuipIndex((prev) => (prev + 1) % HERO_QUIPS.length);
                        }}
                        className={`min-h-[34px] rounded-xl px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#4C356F] text-[#FFFDF9]'
                            : 'bg-[#F8F5EE] text-[#5A5349] hover:bg-[#EEE7F4] hover:text-[#29251F]'
                        }`}
                      >
                        {p.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
