import type { ExperienceLevelId, IntensityId } from './types.ts';

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MIN_RESUME_CHARS = 80;
export const MAX_RESUME_CHARS = 30000;
export const MAX_TARGET_ROLE_CHARS = 120;
export const MAX_CONTEXT_CHARS = 600;
export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'] as const;

export interface IntensityOption {
  id: IntensityId;
  label: string;
  shortLabel: string;
  description: string;
  heatLevel: 1 | 2 | 3;
}

export const INTENSITY_OPTIONS: IntensityOption[] = [
  {
    id: 'mild',
    label: 'Lightly Toasted',
    shortLabel: 'Lightly Toasted',
    description: 'Gentle jokes, warm encouragement, and constructive feedback that still leaves your confidence intact.',
    heatLevel: 1,
  },
  {
    id: 'medium',
    label: 'Golden Brown',
    shortLabel: 'Golden Brown',
    description: 'Sharper sarcasm, unmistakable teasing, and honest callouts where your bullets get vague.',
    heatLevel: 2,
  },
  {
    id: 'crispy',
    label: 'Extra Crispy',
    shortLabel: 'Extra Crispy',
    description: 'Bold, direct, maximally witty roasting with zero fluff — still fair, never cruel about you as a person.',
    heatLevel: 3,
  },
];

export interface ExperienceOption {
  id: ExperienceLevelId;
  label: string;
  guidance: string;
}

export const EXPERIENCE_OPTIONS: ExperienceOption[] = [
  { id: 'student', label: 'Student', guidance: 'Currently studying' },
  { id: 'fresher', label: 'Fresher', guidance: 'Recent graduate' },
  { id: 'internship', label: 'Internship applicant', guidance: 'Applying for internships' },
  { id: '0_2_years', label: '0–2 years', guidance: 'Early career' },
  { id: '2_5_years', label: '2–5 years', guidance: 'Mid-level' },
  { id: '5_plus_years', label: '5+ years', guidance: 'Experienced / senior' },
];

export const EXAMPLE_ROLES: string[] = [
  'AI Product Manager',
  'Business Analyst',
  'Software Engineer',
  'UI/UX Designer',
  'Project Manager',
  'Data Analyst',
  'Marketing Intern',
];

export const HERO_QUIPS: string[] = [
  "Your resume says you're a team player. So does literally everyone else's.",
  'I have reviewed 400 resumes today. Yours made me question my lunch break.',
  "Don't worry, bestie. I've seen worse. Not much worse, but worse.",
  'Three bullet points starting with "Responsible for"? Brave choice.',
  'Listed Microsoft Word as a core technical skill. Boldly nostalgic.',
];

export const LOADING_MESSAGES: string[] = [
  'Reading your professional autobiography...',
  'Investigating your suspicious skill claims...',
  "Checking whether 'team player' has any supporting evidence...",
  'Consulting the Department of Unnecessary Adjectives...',
  'Asking the HR department for emotional support...',
  'Preparing constructive criticism with unnecessary enthusiasm...',
  'Counting how many times "passionate" appeared without proof...',
  'Drafting your before-and-after glow-up plan...',
];

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
