import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PERSONALITIES } from '../shared/personalities.ts';
import type { PersonalityId } from '../shared/types.ts';
import { PotatoAvatar } from './PotatoAvatar.tsx';

interface PersonalityGalleryProps {
  selectedPersonality: PersonalityId;
  onSelectPersonality: (id: PersonalityId) => void;
}

export function PersonalityGallery({
  selectedPersonality,
  onSelectPersonality,
}: PersonalityGalleryProps) {
  return (
    <section
      id="meet-your-potato"
      className="border-b border-[#E5DEC9] bg-[#EEE7F4]/65 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#7452A8]">Meet your Potatoes</p>
            <h2 className="mt-2 max-w-2xl font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em] text-[#29251F] text-balance">
              Six HR departments. Six wildly different bedside manners.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5A5349]">
            Every personality uses its own dedicated voice instructions across the
            entire report — not just the opening sentence.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PERSONALITIES.map((persona, index) => {
            const isSelected = persona.id === selectedPersonality;
            return (
              <motion.article
                key={persona.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex h-full flex-col rounded-3xl border bg-[#FFFDF9] p-6 transition-all ${
                  isSelected
                    ? 'border-[#7452A8] editorial-shadow-hover'
                    : 'border-[#E5DEC9] hover:border-[#C2B3D9] editorial-shadow'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#827B70]">
                  <span className="font-medium text-[#4C356F]">
                    {persona.orderNumber} · {persona.signatureStyle}
                  </span>
                  {isSelected && (
                    <span className="font-semibold text-[#7452A8]">Selected</span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-center rounded-2xl bg-[#F8F5EE] p-4">
                  <PotatoAvatar
                    personalityId={persona.id}
                    className="h-40 w-40 transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>

                <h3 className="mt-5 font-display text-xl font-bold text-[#29251F]">
                  {persona.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#7452A8]">
                  {persona.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5A5349]">
                  {persona.description}
                </p>

                <blockquote className="mt-4 rounded-2xl bg-[#F8F5EE] px-4 py-3 text-sm italic leading-relaxed text-[#4C356F]">
                  &ldquo;{persona.sampleLine}&rdquo;
                </blockquote>

                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    onClick={() => onSelectPersonality(persona.id)}
                    className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#4C356F] text-[#FFFDF9]'
                        : 'bg-[#EEE7F4] text-[#4C356F] hover:bg-[#7452A8] hover:text-[#FFFDF9]'
                    }`}
                  >
                    Roast with {persona.shortName}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
