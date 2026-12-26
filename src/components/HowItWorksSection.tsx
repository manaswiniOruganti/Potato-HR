import { FileUp, MessageSquareQuote, Sparkles } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Upload your resume',
    description:
      'Drop in a PDF, DOCX, or TXT file up to 5 MB. We extract selectable text right in your browser before analysis — no account needed.',
    icon: FileUp,
  },
  {
    number: '02',
    title: 'Select your Potato',
    description:
      'Choose from six genuinely distinct personalities, pick your roast heat level, and optionally add a target role or experience stage.',
    icon: MessageSquareQuote,
  },
  {
    number: '03',
    title: 'Receive your roast & glow-up',
    description:
      'Get a structured editorial verdict with section scores, honest red flags, quick wins, and truthful before-and-after rewrites ready to share.',
    icon: Sparkles,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#E5DEC9] bg-[#FFFDF9] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Process Overview */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#7452A8]">How it works</p>
            <h2 className="mt-2 max-w-xl font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em] text-[#29251F] text-balance">
              Three quick steps from polite resume to memorable one.
            </h2>

            <div className="mt-8 divide-y divide-[#ECE5D9] border-t border-b border-[#ECE5D9]">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.number} className="flex gap-5 py-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEE7F4] text-[#4C356F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-xs font-semibold text-[#827B70] tabular-nums">
                        Step {step.number}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[#29251F]">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#5A5349]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Illustrative Format Preview (clearly labelled as format anatomy, not a fake AI output) */}
          <div className="lg:col-span-5 lg:pt-10">
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#F8F5EE] p-6 sm:p-7">
              <p className="text-xs font-medium text-[#827B70]">
                Inside every report · Format preview
              </p>

              <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-[#E5DEC9] pb-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#29251F]">
                    Section-by-section critique
                  </h3>
                  <p className="mt-0.5 text-xs text-[#827B70]">
                    Paired with your selected Potato&rsquo;s voice
                  </p>
                </div>
                <span className="font-display text-xl font-bold text-[#7452A8] tabular-nums">
                  0–100
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#4C356F]">Original bullet</p>
                  <p className="mt-1 rounded-xl bg-[#FAF0E6] px-3.5 py-2.5 text-sm text-[#4C453D]">
                    &ldquo;Worked on improving website speed and helped the team deploy updates.&rdquo;
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#507C5D]">Truthful rewrite guide</p>
                  <p className="mt-1 rounded-xl bg-[#EBF0EC] px-3.5 py-2.5 text-sm text-[#29251F]">
                    &ldquo;Reduced page load time by [X%] by optimizing assets and shipped [N] weekly production updates with the engineering team.&rdquo;
                  </p>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[#827B70]">
                Notice the brackets — we never invent fake numbers. Your AI report flags what
                needs proof and shows you where your real metrics belong.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
