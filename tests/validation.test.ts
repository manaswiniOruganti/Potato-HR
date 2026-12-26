import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_RESUME_CHARS } from '../src/shared/constants.ts';
import { validateRoastReport, validateRoastRequest } from '../server/validation.ts';

const SAMPLE_RESUME =
  'Alex Rivera\nSoftware Engineering Student\nEducation: B.S. Computer Science, State University (2026)\nProjects: Built a campus study group scheduler using React and TypeScript that helped classmates organize weekly sessions.\nSkills: TypeScript, React, SQL, Python, Git.';

test('accepts valid roast request with optional fields', () => {
  const result = validateRoastRequest({
    resumeText: SAMPLE_RESUME,
    personality: 'bossy',
    intensity: 'crispy',
    targetRole: 'Software Engineer',
    experienceLevel: 'student',
    additionalContext: 'Applying for summer internships.',
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.personality, 'bossy');
    assert.equal(result.data.intensity, 'crispy');
    assert.equal(result.data.experienceLevel, 'student');
  }
});

test('rejects invalid personality value', () => {
  const result = validateRoastRequest({
    resumeText: SAMPLE_RESUME,
    personality: 'pirate',
    intensity: 'medium',
  });
  assert.equal(result.ok, false);
});

test('rejects resume text that is too short', () => {
  const result = validateRoastRequest({
    resumeText: 'Too short.',
    personality: 'sweet',
    intensity: 'mild',
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.message, /too short/i);
  }
});

test('rejects oversized resume text', () => {
  const result = validateRoastRequest({
    resumeText: 'A'.repeat(MAX_RESUME_CHARS + 50),
    personality: 'fbi',
    intensity: 'medium',
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.message, /limit/i);
  }
});

test('validates and clamps well-formed AI JSON report', () => {
  const validJson = JSON.stringify({
    headline: 'Promising student resume hiding behind polite filler',
    overallScore: 108, // Should clamp to 100
    scoreLabel: 'Strong foundation',
    openingRoast: 'Cute draft, bestie. Let us sharpen those bullets.',
    summary: 'Clear technical foundation with room to clarify project outcomes.',
    sections: [
      { name: 'Education', score: 85, roast: 'Nice degree.', reality: 'Add relevant coursework.', fix: 'List 2-3 core CS classes.' },
      { name: 'Projects', score: 72, roast: 'Needs receipts.', reality: 'No user count or scope.', fix: 'Add [N students] metric.' },
      { name: 'Skills', score: 78, roast: 'Solid stack.', reality: 'Git alone is baseline.', fix: 'Group by language and framework.' },
      { name: 'Formatting', score: 80, roast: 'Readable.', reality: 'Clean single column.', fix: 'Keep consistent date alignment.' },
    ],
    strengths: ['Clear project using React and TypeScript', 'Relevant degree track'],
    redFlags: ['No measurable project outcomes', 'Missing link to GitHub or live demo'],
    quickWins: ['Add a GitHub URL', 'Include target role headline', 'Quantify weekly users with real counts'],
    rewrites: [
      {
        before: 'Built a campus study group scheduler using React and TypeScript.',
        after: 'Built a React and TypeScript study group scheduler used by [N] classmates to coordinate weekly sessions.',
        why: 'Adds scope without inventing unverified metrics.',
      },
    ],
    closingLine: 'You have the goods, now stop hiding them in the pantry.',
  });

  const result = validateRoastReport(validJson);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.overallScore, 100);
    assert.equal(result.data.sections.length, 4);
  }
});

test('rejects malformed AI JSON responses', () => {
  const result = validateRoastReport('not valid json {oops');
  assert.equal(result.ok, false);
});
