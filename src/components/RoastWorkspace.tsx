import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import {
  EXAMPLE_ROLES,
  EXPERIENCE_OPTIONS,
  INTENSITY_OPTIONS,
  MAX_CONTEXT_CHARS,
  MAX_TARGET_ROLE_CHARS,
  formatFileSize,
} from '../shared/constants.ts';
import { PERSONALITIES } from '../shared/personalities.ts';
import type {
  ExperienceLevelId,
  IntensityId,
  PersonalityId,
} from '../shared/types.ts';
import { extractResumeFromFile } from '../utils/documentExtractor.ts';
import { ErrorBanner, type DisplayError } from './ErrorBanner.tsx';
import { PotatoAvatar } from './PotatoAvatar.tsx';

export interface UploadedResumeState {
  fileName: string;
  fileSize: number;
  format: 'pdf' | 'docx' | 'txt';
  text: string;
  wordCount: number;
  charCount: number;
  pageCount?: number;
  wasTruncated: boolean;
}

interface RoastWorkspaceProps {
  resume: UploadedResumeState | null;
  onResumeChange: (next: UploadedResumeState | null) => void;
  personality: PersonalityId;
  onPersonalityChange: (id: PersonalityId) => void;
  intensity: IntensityId;
  onIntensityChange: (id: IntensityId) => void;
  targetRole: string;
  onTargetRoleChange: (val: string) => void;
  experienceLevel: ExperienceLevelId | '';
  onExperienceLevelChange: (val: ExperienceLevelId | '') => void;
  additionalContext: string;
  onAdditionalContextChange: (val: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  apiError: DisplayError | null;
  onDismissApiError: () => void;
  onBackHome: () => void;
  serverConfigured: boolean | null;
}

export function RoastWorkspace({
  resume,
  onResumeChange,
  personality,
  onPersonalityChange,
  intensity,
  onIntensityChange,
  targetRole,
  onTargetRoleChange,
  experienceLevel,
  onExperienceLevelChange,
  additionalContext,
  onAdditionalContextChange,
  onSubmit,
  isSubmitting,
  apiError,
  onDismissApiError,
  onBackHome,
  serverConfigured,
}: RoastWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadError, setUploadError] = useState<DisplayError | null>(null);

  const processFile = async (file: File) => {
    setUploadError(null);
    onDismissApiError();
    setIsExtracting(true);
    try {
      const result = await extractResumeFromFile(file);
      if (!result.ok) {
        onResumeChange(null);
        setUploadError({
          code: result.code,
          title: result.title,
          message: result.message,
          actionHint: result.actionHint,
          retryable: false,
        });
        return;
      }

      onResumeChange({
        fileName: file.name,
        fileSize: file.size,
        format: result.format,
        text: result.text,
        wordCount: result.wordCount,
        charCount: result.charCount,
        pageCount: result.pageCount,
        wasTruncated: result.wasTruncated,
      });
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    onResumeChange(null);
    setUploadError(null);
    onDismissApiError();
  };

  const canSubmit = Boolean(resume && resume.text.length >= 80 && !isExtracting && !isSubmitting);

  return (
    <section className="paper-surface min-h-[calc(100vh-4rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top context bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#5A5349] transition-colors hover:text-[#29251F] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </button>
          <p className="text-xs text-[#827B70]">
            Step 1: Upload · Step 2: Configure · Step 3: Roast
          </p>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-tight tracking-[-0.025em] text-[#29251F] text-balance">
            Step into Potato&rsquo;s office.
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#5A5349]">
            Upload a real resume, choose how dramatic you want the feedback, and
            submit when ready. We never save your file to local storage or permanent
            storage by default.
          </p>
        </div>

        {/* Honest server configuration warning if backend reports no GEMINI_API_KEY */}
        {serverConfigured === false && (
          <div className="mt-6">
            <ErrorBanner
              error={{
                code: 'MISSING_API_KEY',
                title: 'AI analysis requires a server-side GEMINI_API_KEY',
                message:
                  'Document upload and text extraction work right now, but generating a real AI roast requires GEMINI_API_KEY to be configured on the server.',
                actionHint:
                  'Add GEMINI_API_KEY in the Settings > Secrets panel (or your Vercel / server environment variables) and restart or redeploy.',
                retryable: false,
              }}
            />
          </div>
        )}

        {apiError && (
          <div className="mt-6">
            <ErrorBanner
              error={apiError}
              onRetry={apiError.retryable && canSubmit ? onSubmit : undefined}
              onDismiss={onDismissApiError}
              retryLabel="Retry roast"
            />
          </div>
        )}

        <div className="mt-8 space-y-8">
          {/* 1. Resume Upload Card */}
          <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 editorial-shadow sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#7452A8]">01 · Document upload</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
                  Upload your resume
                </h2>
              </div>
              <p className="text-xs text-[#827B70]">PDF, DOCX, or TXT · Max 5 MB</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="sr-only"
              aria-label="Upload resume file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
              }}
            />

            {!resume ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  isDragging
                    ? 'border-[#7452A8] bg-[#EEE7F4]/70'
                    : 'border-[#D5CCBC] bg-[#F8F5EE]/70 hover:border-[#7452A8]/60'
                }`}
              >
                {isExtracting ? (
                  <>
                    <Loader2
                      className="h-9 w-9 animate-spin text-[#7452A8]"
                      aria-hidden="true"
                    />
                    <p className="mt-4 font-display text-base font-semibold text-[#29251F]">
                      Extracting selectable text from your resume...
                    </p>
                    <p className="mt-1 text-sm text-[#827B70]">
                      Processing locally in your browser before sending anything out.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEE7F4] text-[#4C356F]">
                      <Upload className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="mt-4 font-display text-lg font-semibold text-[#29251F]">
                      Drag and drop your resume here
                    </p>
                    <p className="mt-1 text-sm text-[#827B70]">
                      Or pick a text-based PDF, DOCX, or TXT file from your device.
                    </p>
                    <button
                      type="button"
                      onClick={handleBrowseClick}
                      className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4C356F] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#3A2857] cursor-pointer"
                    >
                      Browse files
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[#CBD8CE] bg-[#F2F6F3] p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#507C5D]/15 text-[#507C5D]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#3C6147]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Text extracted successfully
                      </p>
                      <p className="mt-0.5 truncate font-display text-base font-semibold text-[#29251F]">
                        {resume.fileName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5A5349] tabular-nums">
                        {resume.format.toUpperCase()} · {formatFileSize(resume.fileSize)}
                        {resume.pageCount ? ` · ${resume.pageCount} page${resume.pageCount > 1 ? 's' : ''}` : ''}
                        {` · ${resume.wordCount.toLocaleString()} words extracted`}
                      </p>
                      {resume.wasTruncated && (
                        <p className="mt-1.5 text-xs text-[#9B4D18]">
                          Note: Very long document trimmed to the first 30,000 characters for analysis.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleBrowseClick}
                      disabled={isExtracting || isSubmitting}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C6CFC8] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#29251F] transition-colors hover:border-[#7452A8] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleRemove}
                      disabled={isExtracting || isSubmitting}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E0CFC2] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#8B4218] transition-colors hover:bg-[#FCF2EA] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="mt-4">
                <ErrorBanner
                  error={uploadError}
                  onDismiss={() => setUploadError(null)}
                />
              </div>
            )}

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#6E675C]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#507C5D]" aria-hidden="true" />
              <span>
                Privacy note: Only the extracted text is sent over HTTPS to our server
                and the configured Gemini AI provider to generate your roast (we never
                store resumes in your browser&rsquo;s local storage or keep permanent file
                copies). The AI provider&rsquo;s own data-handling policies apply.
              </span>
            </p>
          </div>

          {/* 2. Personality Selection */}
          <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 editorial-shadow sm:p-8">
            <p className="text-xs font-medium text-[#7452A8]">02 · Reviewer personality</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
              Choose your Potato
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PERSONALITIES.map((p) => {
                const active = p.id === personality;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPersonalityChange(p.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#7452A8] bg-[#EEE7F4] text-[#29251F]'
                        : 'border-[#E5DEC9] bg-[#F8F5EE]/70 text-[#29251F] hover:border-[#C2B3D9]'
                    }`}
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FFFDF9] p-1">
                      <PotatoAvatar personalityId={p.id} className="h-14 w-14" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold leading-snug text-[#29251F]">
                        {p.shortName}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#5A5349] line-clamp-2">
                        {p.signatureStyle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Intensity + Optional Target Role & Experience */}
          <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 editorial-shadow sm:p-8">
            <p className="text-xs font-medium text-[#7452A8]">03 · Calibration</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
              Set roast heat &amp; context
            </h2>

            {/* Intensity selector */}
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-[#29251F]">
                Roast intensity
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {INTENSITY_OPTIONS.map((option) => {
                  const active = option.id === intensity;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onIntensityChange(option.id)}
                      aria-pressed={active}
                      className={`flex flex-col rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#EF8C43] bg-[#FCF2E8] text-[#29251F]'
                          : 'border-[#E5DEC9] bg-[#F8F5EE]/70 text-[#29251F] hover:border-[#E2C2A6]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-display text-base font-bold text-[#29251F]">
                          {option.label}
                        </span>
                        <span
                          className="flex items-center gap-1"
                          aria-label={`Heat level ${option.heatLevel} of 3`}
                        >
                          {[1, 2, 3].map((lvl) => (
                            <span
                              key={lvl}
                              className={`h-2 w-2 rounded-full ${
                                lvl <= option.heatLevel
                                  ? 'bg-[#EF8C43]'
                                  : 'bg-[#DFD7CA]'
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5A5349]">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Target role & Experience level */}
            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label
                  htmlFor="target-role"
                  className="block text-sm font-semibold text-[#29251F]"
                >
                  Target role <span className="font-normal text-[#827B70]">(optional)</span>
                </label>
                <input
                  id="target-role"
                  type="text"
                  maxLength={MAX_TARGET_ROLE_CHARS}
                  value={targetRole}
                  onChange={(e) => onTargetRoleChange(e.target.value)}
                  placeholder="e.g. AI Product Manager"
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-[#D8CFC0] bg-[#F8F5EE] px-4 py-2.5 text-sm text-[#29251F] placeholder:text-[#968E82] focus:border-[#7452A8] focus:bg-[#FFFDF9]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EXAMPLE_ROLES.slice(0, 5).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => onTargetRoleChange(role)}
                      className="rounded-lg bg-[#F0EAE0] px-2.5 py-1 text-xs text-[#5A5349] transition-colors hover:bg-[#EEE7F4] hover:text-[#4C356F] cursor-pointer"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="experience-level"
                  className="block text-sm font-semibold text-[#29251F]"
                >
                  Experience level <span className="font-normal text-[#827B70]">(optional)</span>
                </label>
                <select
                  id="experience-level"
                  value={experienceLevel}
                  onChange={(e) =>
                    onExperienceLevelChange(e.target.value as ExperienceLevelId | '')
                  }
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-[#D8CFC0] bg-[#F8F5EE] px-4 py-2.5 text-sm text-[#29251F] focus:border-[#7452A8] focus:bg-[#FFFDF9]"
                >
                  <option value="">Auto-detect fairly from resume</option>
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label} — {opt.guidance}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs leading-relaxed text-[#827B70]">
                  Students, interns, and freshers are judged fairly on projects and
                  initiative — never penalised for lacking five years of tenure.
                </p>
              </div>
            </div>

            {/* Additional context */}
            <div className="mt-6">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="additional-context"
                  className="block text-sm font-semibold text-[#29251F]"
                >
                  Additional context <span className="font-normal text-[#827B70]">(optional)</span>
                </label>
                <span className="text-xs text-[#827B70] tabular-nums">
                  {additionalContext.length} / {MAX_CONTEXT_CHARS}
                </span>
              </div>
              <textarea
                id="additional-context"
                rows={3}
                maxLength={MAX_CONTEXT_CHARS}
                value={additionalContext}
                onChange={(e) => onAdditionalContextChange(e.target.value)}
                placeholder="Anything specific you want Potato to focus on? e.g. switching from finance to product, applying for summer internships, worried my summary sounds generic..."
                className="mt-2 w-full rounded-xl border border-[#D8CFC0] bg-[#F8F5EE] px-4 py-3 text-sm leading-relaxed text-[#29251F] placeholder:text-[#968E82] focus:border-[#7452A8] focus:bg-[#FFFDF9]"
              />
            </div>

            {/* Primary Submit Action */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#ECE5D9] pt-6 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-[#827B70]">
                {resume
                  ? `Ready to analyse "${resume.fileName}" (${resume.wordCount.toLocaleString()} words).`
                  : 'Upload a valid PDF, DOCX, or TXT resume above to enable roasting.'}
              </p>
              <button
                type="button"
                onClick={onSubmit}
                disabled={!canSubmit}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7452A8] px-7 py-3 text-sm font-bold tracking-wide text-[#FFFDF9] editorial-shadow transition-all hover:bg-[#4C356F] disabled:cursor-not-allowed disabled:bg-[#C9BED8] disabled:shadow-none sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending to Potato...
                  </>
                ) : (
                  'Roast my resume'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
