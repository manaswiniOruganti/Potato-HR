import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSystemInstruction, buildUserPrompt } from '../server/promptBuilder.ts';
import type { PersonalityId } from '../src/shared/types.ts';

const ALL_PERSONALITIES: PersonalityId[] = [
  'sweet',
  'flirty',
  'bossy',
  'indian_mom',
  'gen_z',
  'fbi',
];

test('all six personalities produce genuinely distinct system prompts', () => {
  const prompts = ALL_PERSONALITIES.map((id) => buildSystemInstruction(id, 'medium', 'fresher'));
  const unique = new Set(prompts);
  assert.equal(unique.size, 6);
});

test('intensity levels change system prompt directives', () => {
  const mild = buildSystemInstruction('bossy', 'mild');
  const medium = buildSystemInstruction('bossy', 'medium');
  const crispy = buildSystemInstruction('bossy', 'crispy');
  assert.notEqual(mild, medium);
  assert.notEqual(medium, crispy);
  assert.match(mild, /LIGHTLY TOASTED/i);
  assert.match(medium, /GOLDEN BROWN/i);
  assert.match(crispy, /EXTRA CRISPY/i);
});

test('prompt includes anti-fabrication, fresher fairness, and injection boundary rules', () => {
  const studentPrompt = buildSystemInstruction('sweet', 'mild', 'student');
  assert.match(studentPrompt, /NEVER invent/i);
  assert.match(studentPrompt, /STUDENT/i);
  assert.match(studentPrompt, /Do NOT penalise/i);
  assert.match(studentPrompt, /untrusted candidate data/i);

  const userPrompt = buildUserPrompt({
    resumeText: 'Sample resume body text with skills and education.',
    personality: 'sweet',
    intensity: 'mild',
    targetRole: 'Data Analyst',
  });
  assert.match(userPrompt, /<resume_content>/);
  assert.match(userPrompt, /Data Analyst/);
});
