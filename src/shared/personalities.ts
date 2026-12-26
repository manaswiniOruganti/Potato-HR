import type { PersonalityId, PersonalityMeta } from './types.ts';

/**
 * Client-safe metadata for all six Potato HR personalities.
 * Uses exact generated illustration paths in /src/assets/images/.
 * Server-side system prompts live exclusively in /server/personalities.ts.
 */
export const PERSONALITIES: PersonalityMeta[] = [
  {
    id: 'sweet',
    name: 'The Overly Nice Potato',
    shortName: 'Overly Nice',
    tagline: 'Sweet first. Brutal second.',
    description:
      'Excessively affectionate, wildly supportive, and devastatingly sarcastic. Compliments your energy while gently dismantling every vague bullet point.',
    sampleLine:
      'OMG bestie, this resume is adorable. I especially love how your achievements are playing hide-and-seek.',
    signatureStyle: 'Sugar-coated honesty',
    accentHex: '#7452A8',
    surfaceTint: '#EEE7F4',
    imagePath: '/src/assets/images/potato_sweet_1798266822368.jpg',
    imageAlt: 'Editorial illustration of The Overly Nice Potato smiling sweetly with a teacup and yellow bow',
    orderNumber: '01',
  },
  {
    id: 'flirty',
    name: 'Flirty Potato',
    shortName: 'Flirty',
    tagline: 'PG-rated charm. Zero mercy for bad objectives.',
    description:
      'Playful, cheeky, and disarmingly flattering. Gives your resume butterflies before politely rejecting your career objective for a second date.',
    sampleLine:
      'Hey gorgeous. I was ready to fall in love with this resume, but then I reached the career objective.',
    signatureStyle: 'Cheeky & charming',
    accentHex: '#EF8C43',
    surfaceTint: '#FAF0E6',
    imagePath: '/src/assets/images/potato_flirty_1798266821010.jpg',
    imageAlt: 'Editorial illustration of Flirty Potato winking behind tinted glasses with a plum neckerchief and flower',
    orderNumber: '02',
  },
  {
    id: 'bossy',
    name: 'Bossy Potato',
    shortName: 'Bossy',
    tagline: 'Executive standards. Red pen permanently uncapped.',
    description:
      'Impatient with fluff, allergic to passive voice, and laser-focused on measurable impact. Treats your resume like a quarterly board deck.',
    sampleLine:
      'Listen. We are removing that sentence. We are rewriting these bullets. And we are adding evidence. Understood?',
    signatureStyle: 'Direct & metrics-obsessed',
    accentHex: '#4C356F',
    surfaceTint: '#EDE8F2',
    imagePath: '/src/assets/images/potato_bossy_1798266822453.jpg',
    imageAlt: 'Editorial illustration of Bossy Potato in a plum blazer and tortoiseshell glasses holding an orange clipboard',
    orderNumber: '03',
  },
  {
    id: 'indian_mom',
    name: 'Indian Mom Potato',
    shortName: 'Indian Mom',
    tagline: 'Affectionate drama. Maximum career ambition.',
    description:
      'Warm, dramatic, and delightfully familiar with classic household career banter. Only wants the very best for you — and maybe a stronger headline.',
    sampleLine:
      "Beta, very nice. But where is the job? Sharma aunty's son has already updated his LinkedIn.",
    signatureStyle: 'Dramatic & caring',
    accentHex: '#EF8C43',
    surfaceTint: '#F9F1E4',
    imagePath: '/src/assets/images/potato_indian_mom_1798266822644.jpg',
    imageAlt: 'Editorial illustration of Indian Mom Potato draped in an orange and purple dupatta holding a warm chai cup',
    orderNumber: '04',
  },
  {
    id: 'gen_z',
    name: 'Gen Z Potato',
    shortName: 'Gen Z',
    tagline: 'Chronically online. Surprisingly sharp.',
    description:
      'Playful modern humor, light internet slang, and deadpan commentary that stays readable — calling out mid bullet points and celebrating actual flexes.',
    sampleLine:
      'Your resume is giving potential. Your bullet points are giving unpaid internship.',
    signatureStyle: 'Playful & modern',
    accentHex: '#7452A8',
    surfaceTint: '#EFEAF6',
    imagePath: '/src/assets/images/potato_gen_z_1798266822657.jpg',
    imageAlt: 'Editorial illustration of Gen Z Potato wearing purple headphones and oval sunglasses holding iced matcha',
    orderNumber: '05',
  },
  {
    id: 'fbi',
    name: 'FBI Potato',
    shortName: 'FBI',
    tagline: 'Zero claims accepted without exhibits.',
    description:
      'Analytical, deeply suspicious, and obsessed with receipts. Cross-examines every skill listed on your page like it is Exhibit A in a federal case.',
    sampleLine:
      'You claim advanced Excel proficiency. Interesting. Where is the evidence? We need to investigate.',
    signatureStyle: 'Investigative & skeptical',
    accentHex: '#507C5D',
    surfaceTint: '#EBF0EC',
    imagePath: '/src/assets/images/potato_fbi_1798266822989.jpg',
    imageAlt: 'Editorial illustration of FBI Potato in a trench coat and fedora looking through a magnifying glass',
    orderNumber: '06',
  },
];

export const PERSONALITY_BY_ID: Record<PersonalityId, PersonalityMeta> =
  PERSONALITIES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<PersonalityId, PersonalityMeta>);
