import { useState } from 'react';
import { PERSONALITY_BY_ID } from '../shared/personalities.ts';
import type { PersonalityId } from '../shared/types.ts';

interface PotatoAvatarProps {
  personalityId: PersonalityId;
  className?: string;
  blend?: boolean;
  priority?: boolean;
}

export function PotatoAvatar({
  personalityId,
  className = 'h-40 w-40',
  blend = true,
  priority = false,
}: PotatoAvatarProps) {
  const [failed, setFailed] = useState(false);
  const persona = PERSONALITY_BY_ID[personalityId];

  if (failed) {
    return (
      <div
        role="img"
        aria-label={persona.imageAlt}
        className={`flex flex-col items-center justify-center rounded-2xl border border-[#E4DDD1] bg-[#F8F5EE] p-4 text-center ${className}`}
      >
        <svg
          viewBox="0 0 80 80"
          className="h-14 w-14 text-[#4C356F]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 10C24 10 14 26 16 44C18 61 28 70 41 70C55 70 64 59 64 41C64 23 54 10 40 10Z"
            fill="#C99764"
            stroke="#29251F"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="36" r="3" fill="#29251F" />
          <circle cx="48" cy="36" r="3" fill="#29251F" />
          <path d="M33 48C37 51 43 51 47 47" stroke="#29251F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span className="mt-2 font-display text-xs font-semibold text-[#4C356F]">
          {persona.shortName}
        </span>
      </div>
    );
  }

  return (
    <img
      src={persona.imagePath}
      alt={persona.imageAlt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`select-none object-contain ${blend ? 'potato-blend' : ''} ${className}`}
    />
  );
}
