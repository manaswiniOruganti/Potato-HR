import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { LOADING_MESSAGES } from '../shared/constants.ts';
import { PERSONALITIES, PERSONALITY_BY_ID } from '../shared/personalities.ts';
import type { PersonalityId } from '../shared/types.ts';
import { PotatoAvatar } from './PotatoAvatar.tsx';

interface LoadingStageProps {
  selectedPersonality: PersonalityId;
}

export function LoadingStage({ selectedPersonality }: LoadingStageProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [moodOffset, setMoodOffset] = useState(0);

  const selectedPersona = PERSONALITY_BY_ID[selectedPersonality];
  // Cycle primary selected Potato with quick cameo expressions from colleagues
  const expressionOrder: PersonalityId[] = [
    selectedPersonality,
    'fbi',
    selectedPersonality,
    ...PERSONALITIES.filter((p) => p.id !== selectedPersonality && p.id !== 'fbi')
      .slice(0, 2)
      .map((p) => p.id),
  ];

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2900);
    const moodTimer = setInterval(() => {
      setMoodOffset((prev) => (prev + 1) % expressionOrder.length);
    }, 2200);
    return () => {
      clearInterval(msgTimer);
      clearInterval(moodTimer);
    };
  }, [expressionOrder.length]);

  const activeAvatarId = expressionOrder[moodOffset];

  return (
    <section
      aria-live="polite"
      className="paper-surface flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-8 text-center editorial-shadow sm:p-10">
        <p className="text-xs font-medium text-[#7452A8]">
          {selectedPersona.name} is reviewing your resume
        </p>

        <div className="mx-auto mt-6 flex h-56 w-56 items-center justify-center rounded-3xl bg-[#F8F5EE] p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeAvatarId}-${moodOffset}`}
              initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.92, rotate: 4 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <PotatoAvatar personalityId={activeAvatarId} className="h-44 w-44" priority />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-[#29251F]">
          Hold your bullet points.
        </h1>

        <div className="mt-3 flex min-h-[52px] items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={msgIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-sm text-sm leading-relaxed text-[#5A5349]"
            >
              {LOADING_MESSAGES[msgIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Indeterminate editorial loading shimmer (never a fake percentage) */}
        <div
          role="progressbar"
          aria-label="Analysing resume with AI"
          className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[#EEE7F4]"
        >
          <motion.div
            className="h-full w-1/2 rounded-full bg-[#7452A8]"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <p className="mt-5 text-xs text-[#827B70]">
          Waiting on real AI analysis — this usually takes 8 to 20 seconds.
        </p>
      </div>
    </section>
  );
}
